import type { Metadata } from "next";
import { LocalLogin, SignupForm } from "@/components/AuthForms";
import { localMode } from "@/lib/config";

export const metadata: Metadata = { title: "Create your account" };

export default function Signup() {
  return (
    <>
      <div className="auth-header">
        <h1>Create your account</h1>
        <p>Start building your private video vault.</p>
      </div>
      {localMode ? <LocalLogin /> : <SignupForm />}
    </>
  );
}
