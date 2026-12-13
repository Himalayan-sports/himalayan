import { notFound } from 'next/navigation';
import { clubSports, getSportBySlug } from '@/config/clubSports';
import ClubSportTemplate from '@/components/sports/ClubSportTemplate';

export function generateStaticParams() {
  return clubSports.map((sport) => ({ slug: sport.slug }));
}

export default function SportPage({ params }) {
  const sport = getSportBySlug(params.slug);
  if (!sport) notFound();
  return <ClubSportTemplate sport={sport} />;
}
