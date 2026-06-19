import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import HiveApp from '@/components/HiveApp';

export default async function Home() {
  const session = await auth();
  if (!session?.user) redirect('/login');
  return <HiveApp user={session.user as any} />;
}
