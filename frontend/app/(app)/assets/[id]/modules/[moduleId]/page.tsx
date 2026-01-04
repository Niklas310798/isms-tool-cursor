import { RequirementGrid } from '@/components/bsi/requirement-grid';

export default function ModuleImplementationPage({
  params,
}: {
  params: { id: string; moduleId: string };
}) {
  return <RequirementGrid assetId={params.id} moduleId={params.moduleId} />;
}

