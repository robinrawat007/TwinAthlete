interface AthleteSpherePageProps {
  params: {
    slug: string;
  };
}

export default function AthleteSpherePage({ params }: AthleteSpherePageProps) {
  return <main>Sphere for {params.slug}</main>;
}

