interface AthleteBattlePageProps {
  params: {
    slug: string;
  };
}

export default function AthleteBattlePage({ params }: AthleteBattlePageProps) {
  return <main>Battle for {params.slug}</main>;
}

