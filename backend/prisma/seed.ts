import { PrismaClient, BSILayer, AssetType, AssetStatus, ITSystemType, VerbundScope, VerbundStatus, VerbundRole } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

// Load environment variables
dotenv.config({ path: resolve(__dirname, '../.env') });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set in environment variables');
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  console.log('🌱 Seeding database...');
  
  // 1. Seed BSI modules
  console.log('📚 Seeding BSI modules...');
  
  const modules = [
    {
      id: 'sys_1_1',
      identifier: 'SYS.1.1',
      title: 'Allgemeiner Server',
      layer: BSILayer.SYS,
      description: 'Grundlegende Anforderungen für Server',
      edition: '2023',
      isActive: true,
    },
    {
      id: 'sys_2_1',
      identifier: 'SYS.2.1',
      title: 'Allgemeiner Client',
      layer: BSILayer.SYS,
      description: 'Grundlegende Anforderungen für Clients',
      edition: '2023',
      isActive: true,
    },
  ];

  for (const module of modules) {
    await prisma.bSIModule.upsert({
      where: { identifier: module.identifier },
      update: {},
      create: module,
    });
  }

  // 2. Get or create a default tenant (will be created by TenantGuard on first login)
  console.log('🏢 Suche nach Tenant...');
  let tenant = await prisma.tenant.findFirst();
  
  if (!tenant) {
    console.log('   Kein Tenant gefunden. Tenant wird beim ersten Login automatisch erstellt.');
    console.log('   Bitte loggen Sie sich einmal ein, bevor Sie dieses Script ausführen.');
    console.log('   Oder erstellen Sie manuell einen Tenant mit Ihrer Clerk Org ID.');
    process.exit(0);
  }

  console.log(`   Tenant gefunden: ${tenant.name} (${tenant.id})`);

  // 3. Create two Informationsverbünde (without user reference for now)
  console.log('🔐 Creating Informationsverbünde...');
  
  // We need a user ID for createdBy, so we'll use a placeholder or get the first user
  let createdByUserId = 'system';
  const firstUser = await prisma.user.findFirst({
    where: { tenantId: tenant.id },
  });
  if (firstUser) {
    createdByUserId = firstUser.id;
  }
  
  const verbund1 = await prisma.informationsverbund.upsert({
    where: { id: 'verbund-1' },
    update: {},
    create: {
      id: 'verbund-1',
      tenantId: tenant.id,
      name: 'Hauptstandort Berlin',
      description: 'Hauptsitz der Organisation in Berlin mit allen IT-Systemen und Geschäftsprozessen',
      scope: VerbundScope.LOCATION,
      scopeValue: 'Berlin',
      status: VerbundStatus.ACTIVE,
      createdBy: createdByUserId,
    },
  });

  const verbund2 = await prisma.informationsverbund.upsert({
    where: { id: 'verbund-2' },
    update: {},
    create: {
      id: 'verbund-2',
      tenantId: tenant.id,
      name: 'Niederlassung München',
      description: 'Zweigstelle in München mit eigenständigen IT-Systemen',
      scope: VerbundScope.LOCATION,
      scopeValue: 'München',
      status: VerbundStatus.ACTIVE,
      createdBy: createdByUserId,
    },
  });

  console.log('   ✓ Verbund 1: Hauptstandort Berlin');
  console.log('   ✓ Verbund 2: Niederlassung München');
  console.log('');
  console.log('⚠️  WICHTIG: Bitte führen Sie jetzt das grant-access Script aus, um sich Berechtigungen zu geben:');
  console.log('   npm run grant-access <IHR_CLERK_USER_ID>');

  // 4. Create Assets for Verbund 1
  console.log('💻 Creating IT Systems for Verbund 1...');
  
  const server1 = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund1.id,
      type: AssetType.IT_SYSTEM,
      name: 'SRV-WEB-01',
      description: 'Web-Server für die Hauptanwendung',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      itSystem: {
        create: {
          id: 'itsys-1',
          hostname: 'srv-web-01.example.com',
          ipAddress: '192.168.1.10',
          systemType: ITSystemType.SERVER,
          osType: 'Linux',
          osVersion: 'Ubuntu 22.04 LTS',
          location: 'Serverraum Berlin',
          networkZone: 'DMZ',
          manufacturer: 'Dell',
          model: 'PowerEdge R740',
        },
      },
    },
  });

  const client1 = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund1.id,
      type: AssetType.IT_SYSTEM,
      name: 'WS-ADMIN-01',
      description: 'Arbeitsplatzrechner für Administratoren',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      itSystem: {
        create: {
          id: 'itsys-2',
          hostname: 'ws-admin-01',
          ipAddress: '192.168.1.50',
          systemType: ITSystemType.CLIENT,
          osType: 'Windows',
          osVersion: 'Windows 11 Pro',
          location: 'Büro Berlin',
          networkZone: 'Intern',
          manufacturer: 'HP',
          model: 'EliteBook 850',
        },
      },
    },
  });

  const dbServer = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund1.id,
      type: AssetType.IT_SYSTEM,
      name: 'SRV-DB-01',
      description: 'Datenbankserver für Produktionsdaten',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      itSystem: {
        create: {
          id: 'itsys-3',
          hostname: 'srv-db-01.example.com',
          ipAddress: '192.168.1.20',
          systemType: ITSystemType.SERVER,
          osType: 'Linux',
          osVersion: 'Red Hat Enterprise Linux 9',
          location: 'Serverraum Berlin',
          networkZone: 'Intern',
          manufacturer: 'IBM',
          model: 'System x3650',
        },
      },
    },
  });

  console.log('📄 Creating Information Assets for Verbund 1...');
  
  const customerData = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund1.id,
      type: AssetType.INFORMATION,
      name: 'Kundendatenbank',
      description: 'Zentrale Datenbank mit allen Kundendaten',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      information: {
        create: {
          id: 'info-1',
          dataClassification: 'CONFIDENTIAL',
          dataCategory: 'Customer Data',
          containsPersonalData: true,
          gdprCategory: 'Personal Data',
          retentionPeriod: '10 Jahre',
        },
      },
    },
  });

  const employeeData = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund1.id,
      type: AssetType.INFORMATION,
      name: 'Mitarbeiterdaten',
      description: 'Personaldaten aller Mitarbeiter',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      information: {
        create: {
          id: 'info-2',
          dataClassification: 'CONFIDENTIAL',
          dataCategory: 'HR Data',
          containsPersonalData: true,
          gdprCategory: 'Personal Data',
          retentionPeriod: '30 Jahre',
        },
      },
    },
  });

  console.log('⚙️ Creating Business Processes for Verbund 1...');
  
  const orderProcess = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund1.id,
      type: AssetType.BUSINESS_PROCESS,
      name: 'Bestellabwicklung',
      description: 'Kompletter Prozess von der Bestellung bis zur Lieferung',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      businessProcess: {
        create: {
          id: 'process-1',
          processOwner: 'Vertriebsleitung',
          department: 'Vertrieb',
          businessCriticality: 'HIGH',
          processSteps: {
            steps: [
              'Bestellung empfangen',
              'Verfügbarkeit prüfen',
              'Auftrag bestätigen',
              'Lagerbestand aktualisieren',
              'Rechnung erstellen',
              'Versand vorbereiten',
            ],
          },
        },
      },
    },
  });

  const hrProcess = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund1.id,
      type: AssetType.BUSINESS_PROCESS,
      name: 'Personalverwaltung',
      description: 'Prozess für Einstellung, Verwaltung und Entlassung von Mitarbeitern',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      businessProcess: {
        create: {
          id: 'process-2',
          processOwner: 'HR-Leitung',
          department: 'Personal',
          businessCriticality: 'MEDIUM',
          processSteps: {
            steps: [
              'Bewerbung erhalten',
              'Bewerbung prüfen',
              'Vorstellungsgespräch führen',
              'Entscheidung treffen',
              'Vertrag erstellen',
              'Onboarding durchführen',
            ],
          },
        },
      },
    },
  });

  // 7. Create Assets for Verbund 2
  console.log('💻 Creating IT Systems for Verbund 2...');
  
  const server2 = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund2.id,
      type: AssetType.IT_SYSTEM,
      name: 'SRV-MUC-01',
      description: 'Server für Münchener Niederlassung',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      itSystem: {
        create: {
          id: 'itsys-4',
          hostname: 'srv-muc-01.example.com',
          ipAddress: '192.168.2.10',
          systemType: ITSystemType.SERVER,
          osType: 'Linux',
          osVersion: 'Debian 12',
          location: 'Serverraum München',
          networkZone: 'Intern',
          manufacturer: 'Supermicro',
          model: 'SuperServer 6029P',
        },
      },
    },
  });

  const mobileDevice = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund2.id,
      type: AssetType.IT_SYSTEM,
      name: 'MD-FIELD-01',
      description: 'Mobiles Gerät für Außendienst',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      itSystem: {
        create: {
          id: 'itsys-5',
          hostname: 'md-field-01',
          systemType: ITSystemType.MOBILE_DEVICE,
          osType: 'Android',
          osVersion: 'Android 14',
          location: 'Außendienst',
          networkZone: 'Mobile',
          manufacturer: 'Samsung',
          model: 'Galaxy Tab S9',
        },
      },
    },
  });

  console.log('📄 Creating Information Asset for Verbund 2...');
  
  const projectData = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund2.id,
      type: AssetType.INFORMATION,
      name: 'Projektdokumentation',
      description: 'Dokumentation für laufende Projekte in München',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      information: {
        create: {
          id: 'info-3',
          dataClassification: 'INTERNAL',
          dataCategory: 'Project Documentation',
          containsPersonalData: false,
          retentionPeriod: '5 Jahre',
        },
      },
    },
  });

  console.log('⚙️ Creating Business Process for Verbund 2...');
  
  const supportProcess = await prisma.asset.create({
    data: {
      tenantId: tenant.id,
      informationsverbundId: verbund2.id,
      type: AssetType.BUSINESS_PROCESS,
      name: 'Kundensupport',
      description: 'Prozess für Kundenanfragen und Support-Tickets',
      status: AssetStatus.ACTIVE,
      responsibleUserId: firstUser?.id,
      businessProcess: {
        create: {
          id: 'process-3',
          processOwner: 'Support-Leitung',
          department: 'Support',
          businessCriticality: 'HIGH',
          processSteps: {
            steps: [
              'Ticket erstellen',
              'Priorität setzen',
              'Zuständigkeit zuweisen',
              'Lösung erarbeiten',
              'Kunde informieren',
              'Ticket schließen',
            ],
          },
        },
      },
    },
  });

  console.log('✅ Seeding completed successfully!');
  console.log(`   - Created 2 Informationsverbünde`);
  console.log(`   - Created 5 IT Systems`);
  console.log(`   - Created 3 Information Assets`);
  console.log(`   - Created 3 Business Processes`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

