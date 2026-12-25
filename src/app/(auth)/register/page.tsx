import { redirect } from 'next/navigation';

// Pendaftaran ditutup: situs ini untuk showcase, pengunjung memakai mode demo.
export default function RegisterPage() {
  redirect('/login');
}
