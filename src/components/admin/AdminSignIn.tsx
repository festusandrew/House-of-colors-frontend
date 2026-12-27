"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Notice } from "@/components/ui/EmptyState";
import { Field } from "@/components/ui/Field";
import { LockIcon } from "@/components/ui/icons";
import { signInStaff } from "@/lib/admin/data";
import { imagePath } from "@/lib/catalog";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import styles from "./shell.module.css";

export function AdminSignIn() {
  const [errors, setErrors] = useState<Errors>({});
  return (
    <main className={styles.signIn}>
      <div>
        <Image src="/images/house-of-colors/brand-logo.png" alt="House of Colors" width={440} height={240} loading="eager" />
        <h1>Sign in to the admin</h1>
        <form className="stack" noValidate onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const { values, errors: found, ok } = readForm(form, { name: "Enter your name.", email: "Enter your work email.", password: "Enter a password." });
          setErrors(found);
          if (!ok) return focusFirstError(form, found);
          // The password is dropped here. It is never checked or stored.
          signInStaff({ name: values.name, email: values.email });
        }}>
          <Notice icon={<LockIcon size={20} />}>Preview only: this form doesn’t protect anything yet, and any details will work. Don’t use a real password.</Notice>
          <Field label="Name" name="name" autoComplete="name" error={errors.name} />
          <Field label="Work email" name="email" type="email" autoComplete="email" error={errors.email} />
          <Field label="Password" name="password" type="password" autoComplete="off" error={errors.password} />
          <button className="button large block">Sign in</button>
        </form>
        <p><Link className="text-link" href="/">Back to the store</Link></p>
      </div>
      <div className={styles.signInImage}><Image src={imagePath("contrast")} alt="" fill sizes="50vw" loading="eager" /></div>
    </main>
  );
}
