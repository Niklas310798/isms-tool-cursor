'use client';

import { Badge } from '@/components/ui/badge';

export function CIABadges({ protectionNeed }: { protectionNeed: any }) {
  return (
    <div className="flex gap-2">
      <Badge variant="outline">
        V: {protectionNeed.confidentiality}
      </Badge>
      <Badge variant="outline">
        I: {protectionNeed.integrity}
      </Badge>
      <Badge variant="outline">
        A: {protectionNeed.availability}
      </Badge>
    </div>
  );
}

