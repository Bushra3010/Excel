import Image from "next/image";
import LoginForm from "./LoginForm";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex justify-center">
          <Image src="/brand/excel-admission-logo-wide.png" alt="Excel Admission" width={456} height={236} priority className="h-16 w-auto" />
        </div>
        <div className="card p-7 shadow-xl shadow-navy-900/5">
          <h1 className="text-xl font-extrabold text-navy-900">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted">Manage colleges, pages, settings and enquiries.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
