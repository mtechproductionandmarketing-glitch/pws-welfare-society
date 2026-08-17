import type { Metadata } from 'next';
import Image from 'next/image';
import { Users } from 'lucide-react';
import { SectionHeading } from '@/components/public/section-heading';
import { EmptyState } from '@/components/ui/empty-state';
import { getActiveTeamMembers } from '@/lib/data/public';
import { getPublicMediaUrl } from '@/lib/utils/media';

export const metadata: Metadata = {
  title: 'Our Team',
  description: 'Meet the office-bearers and committee members of the PAF-IAST Welfare Society.',
};

export default async function TeamPage() {
  const team = await getActiveTeamMembers();

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <SectionHeading
        eyebrow="Who We Are"
        title="Our Team"
        description="The student office-bearers and committee members leading PWS this year."
      />

      {team.length === 0 ? (
        <div className="mt-10">
          <EmptyState icon={Users} title="Team information coming soon" />
        </div>
      ) : (
        <div className="mt-12 grid gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {team.map((member) => {
            const photoUrl = getPublicMediaUrl(member.photo_path);
            return (
              <div key={member.id} className="text-center">
                <div className="relative mx-auto aspect-square w-full max-w-[180px] overflow-hidden rounded-full bg-pws-secondary/15">
                  {photoUrl ? (
                    <Image
                      src={photoUrl}
                      alt={`Portrait of ${member.full_name}`}
                      fill
                      sizes="180px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Users className="h-10 w-10 text-pws-secondary" strokeWidth={1.25} />
                    </div>
                  )}
                </div>
                <h3 className="font-display mt-4 text-base font-semibold text-pws-charcoal">
                  {member.full_name}
                </h3>
                <p className="text-sm text-pws-tertiary">{member.role_title}</p>
                {member.bio && (
                  <p className="mt-2 text-xs text-pws-charcoal/60">{member.bio}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
