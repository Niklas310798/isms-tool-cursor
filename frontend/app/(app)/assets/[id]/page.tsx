import { AssetDetailView } from '@/components/assets/AssetDetailView';

export default function AssetDetailPage({ params }: { params: { id: string } }) {
  return <AssetDetailView assetId={params.id} />;
}

