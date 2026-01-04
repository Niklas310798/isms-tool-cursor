import { PrismaClient, VerbundRole } from '@prisma/client';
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
  // Get Clerk User ID from command line argument
  const clerkUserId = process.argv[2];
  const clerkOrgId = process.argv[3];

  if (!clerkUserId) {
    console.error('❌ Bitte geben Sie Ihre Clerk User ID als Argument an:');
    console.error('   npm run grant-access <CLERK_USER_ID> [CLERK_ORG_ID]');
    console.error('');
    console.error('Sie finden Ihre User ID in der Clerk Dashboard URL oder in der Browser-Konsole.');
    process.exit(1);
  }

  console.log(`🔐 Berechtige User ${clerkUserId}...`);

  // Find or create tenant
  let tenant = await prisma.tenant.findFirst({
    where: clerkOrgId ? { clerkOrgId } : undefined,
  });

  if (!tenant) {
    // If no orgId provided, try to find any tenant or create a default one
    tenant = await prisma.tenant.findFirst();
    
    if (!tenant) {
      console.log('🏢 Erstelle neuen Tenant...');
      tenant = await prisma.tenant.create({
        data: {
          clerkOrgId: clerkOrgId || `org-${clerkUserId}`,
          name: 'Standard Organisation',
          status: 'ACTIVE',
        },
      });
    }
  }

  console.log(`   Tenant: ${tenant.name} (${tenant.id})`);

  // Find or create user
  let user = await prisma.user.findUnique({
    where: { clerkUserId },
  });

  if (!user) {
    console.log('👤 Erstelle neuen User...');
    user = await prisma.user.create({
      data: {
        clerkUserId,
        tenantId: tenant.id,
        email: `${clerkUserId}@example.com`, // Placeholder, wird beim ersten Login aktualisiert
        role: 'TENANT_ADMIN',
        isSuperAdmin: false,
      },
    });
  } else {
    console.log(`   User gefunden: ${user.email}`);
  }

  // Get all active verbünde
  const verbaende = await prisma.informationsverbund.findMany({
    where: {
      tenantId: tenant.id,
      status: 'ACTIVE',
    },
  });

  if (verbaende.length === 0) {
    console.error('❌ Keine Informationsverbünde gefunden!');
    console.error('   Bitte führen Sie zuerst das Seed-Script aus: npm run prisma:seed');
    process.exit(1);
  }

  console.log(`📋 Gefundene Verbünde: ${verbaende.length}`);

  // Grant access to all verbünde
  let firstVerbund = true;
  for (const verbund of verbaende) {
    const existingAccess = await prisma.verbundUserAccess.findUnique({
      where: {
        informationsverbundId_userId: {
          informationsverbundId: verbund.id,
          userId: user.id,
        },
      },
    });

    if (existingAccess) {
      console.log(`   ✓ Bereits berechtigt: ${verbund.name}`);
    } else {
      await prisma.verbundUserAccess.create({
        data: {
          tenantId: tenant.id,
          informationsverbundId: verbund.id,
          userId: user.id,
          role: VerbundRole.ADMIN,
          canViewDetails: true,
          canEdit: true,
          canManageUsers: true,
          canManageModules: true,
          isDefault: firstVerbund, // First verbund is default
          grantedBy: user.id,
        },
      });
      console.log(`   ✓ Berechtigung erteilt: ${verbund.name}${firstVerbund ? ' (Standard)' : ''}`);
    }
    firstVerbund = false;
  }

  console.log('');
  console.log('✅ Berechtigungen erfolgreich erteilt!');
  console.log(`   User: ${user.email || clerkUserId}`);
  console.log(`   Verbünde: ${verbaende.length}`);
}

main()
  .catch((e) => {
    console.error('❌ Fehler:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

