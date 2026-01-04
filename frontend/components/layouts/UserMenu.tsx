'use client';

import { UserButton } from '@clerk/nextjs';
import { SignedIn, SignedOut } from '@clerk/nextjs';

export function UserMenu() {
  return (
    <>
      <SignedIn>
        <UserButton 
          appearance={{
            elements: {
              avatarBox: 'h-9 w-9',
            },
          }}
        />
      </SignedIn>
      <SignedOut>
        <div className="text-sm text-muted-foreground">Nicht angemeldet</div>
      </SignedOut>
    </>
  );
}

