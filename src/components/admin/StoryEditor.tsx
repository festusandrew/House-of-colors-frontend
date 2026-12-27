"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PictureCard } from "@/components/content/PictureCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Field, SelectField, TextareaField } from "@/components/ui/Field";
import { ArrowDownIcon, ArrowUpIcon, BookIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";
import { notify, saveStory, uniqueSlug, useAdminProducts, useAdminStories, type AdminStory } from "@/lib/admin/data";
import { imagePath } from "@/lib/catalog";
import { focusFirstError, readForm, type Errors } from "@/lib/validate";
import { Card, CheckGroup, ImagePicker, PageHead, Status } from "./ui";
import styles from "./admin.module.css";

const blank: AdminStory = { slug: "", title: "", kicker: "Styling", summary: "", image: "studio", alt: "", secondImage: "tailoring", secondAlt: "", sections: [{ heading: "", body: [""] }], productKeys: [], published: false };
type Section = { id: number; heading: string; body: string };
const toSections = (story: AdminStory): Section[] => story.sections.map((s, id) => ({ id, heading: s.heading, body: s.body.join("\n\n") }));

export function StoryEditor({ slug }: { slug: string }) {
  const router = useRouter();
  const stories = useAdminStories();
  const products = useAdminProducts();
  const isNew = slug === "new";
  const saved = isNew ? blank : stories.find((s) => s.slug === slug);
  const [sections, setSections] = useState<Section[]>(() => toSections(saved ?? blank));
  const [preview, setPreview] = useState<Pick<AdminStory, "title" | "summary" | "kicker" | "image">>(saved ?? blank);
  const [errors, setErrors] = useState<Errors>({});
  if (!saved) return <EmptyState icon={<BookIcon size={36} />} title="Story not found" action={<Link className="button" href="/admin/stories">All stories</Link>}>It may have been written in another browser.</EmptyState>;

  const edit = (id: number, change: Partial<Section>) => setSections((all) => all.map((s) => (s.id === id ? { ...s, ...change } : s)));
  const move = (index: number, by: number) => setSections((all) => { const next = [...all]; [next[index], next[index + by]] = [next[index + by], next[index]]; return next; });

  return (
    <>
      <PageHead title={isNew ? "Write a story" : <>{saved.title}<Status>{saved.published ? "Published" : "Draft"}</Status></>} back={{ href: "/admin/stories", label: "Stories" }}>
        <button form="story" className="button small">{isNew ? "Add story" : "Save changes"}</button>
      </PageHead>
      <form id="story" noValidate className={styles.split} onChange={(event) => {
        const data = new FormData(event.currentTarget);
        setPreview({ title: String(data.get("title")), summary: String(data.get("summary")), kicker: String(data.get("kicker")), image: String(data.get("image")) });
      }} onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const { values, errors: found } = readForm(form, { title: "Enter a title.", kicker: "Enter a topic.", summary: "Enter a one-line summary.", alt: "Describe the photo for people who can’t see it." });
        const written = sections.filter((s) => s.heading.trim() || s.body.trim());
        if (!written.length) found[`body-${sections[0]?.id ?? 0}`] = "Write at least one section.";
        setErrors(found);
        if (Object.keys(found).length) return focusFirstError(form, found);
        const next = isNew ? uniqueSlug(values.title, ["new", ...stories.map((s) => s.slug)]) : saved.slug;
        saveStory({
          ...saved, slug: next, title: values.title, kicker: values.kicker, summary: values.summary, image: values.image, alt: values.alt, published: values.published === "Published",
          sections: written.map((s) => ({ heading: s.heading.trim(), body: s.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) })),
          productKeys: new FormData(form).getAll("products").map(String),
        });
        notify(isNew ? "Story added" : "Story saved");
        if (isNew) { form.reset(); setSections(toSections(blank)); setPreview(blank); router.replace(`/admin/stories/${next}`); }
      }}>
        <div className={styles.stackCards}>
          <Card title="Introduction">
            <div className={styles.form}>
              <Field label="Title" name="title" defaultValue={saved.title} error={errors.title} autoComplete="off" />
              <Field label="Topic" name="kicker" defaultValue={saved.kicker} error={errors.kicker} autoComplete="off" hint="One word, such as Styling or Inspiration." />
              <TextareaField label="Summary" name="summary" rows={2} defaultValue={saved.summary} error={errors.summary} />
            </div>
          </Card>
          <Card title="Sections" action={<button type="button" className="button outline small" onClick={() => setSections((all) => [...all, { id: Math.max(-1, ...all.map((s) => s.id)) + 1, heading: "", body: "" }])}><PlusIcon size={18} />Add section</button>}>
            <div className={styles.form}>
              {sections.map((s, i) => (
                <div key={s.id} className={styles.section}>
                  <div className={styles.sectionActions}>
                    <button type="button" className="icon-button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move section ${i + 1} up`}><ArrowUpIcon size={18} /></button>
                    <button type="button" className="icon-button" disabled={i === sections.length - 1} onClick={() => move(i, 1)} aria-label={`Move section ${i + 1} down`}><ArrowDownIcon size={18} /></button>
                    <button type="button" className="icon-button" disabled={sections.length === 1} onClick={() => setSections((all) => all.filter((x) => x.id !== s.id))} aria-label={`Remove section ${i + 1}`}><TrashIcon size={18} /></button>
                  </div>
                  <div className={styles.form}>
                    <Field label={`Heading ${i + 1}`} name={`heading-${s.id}`} required={false} value={s.heading} onChange={(e) => edit(s.id, { heading: e.target.value })} />
                    <TextareaField label="Text" name={`body-${s.id}`} rows={5} value={s.body} onChange={(e) => edit(s.id, { body: e.target.value })} hint="Leave an empty line between paragraphs." error={errors[`body-${s.id}`]} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <Card title="Photo">
            <div className={styles.form}>
              <ImagePicker name="image" defaultValue={saved.image} />
              <Field label="Photo description" name="alt" defaultValue={saved.alt} error={errors.alt} autoComplete="off" hint="Read aloud by screen readers." />
            </div>
          </Card>
        </div>
        <div className={`${styles.stackCards} ${styles.sticky}`}>
          <Card title="Publishing">
            <div className={styles.form}>
              <SelectField label="Status" name="published" defaultValue={saved.published ? "Published" : "Draft"}><option>Published</option><option>Draft</option></SelectField>
              <CheckGroup legend="Products in this story" name="products" selected={saved.productKeys} options={products.map((p) => ({ value: p.key, label: p.name }))} />
            </div>
          </Card>
          <Card title="How it will look"><div inert><PictureCard href="/stories" image={imagePath(preview.image)} title={preview.title || "Story title"} text={preview.summary || "One-line summary"} meta={preview.kicker} /></div></Card>
        </div>
      </form>
    </>
  );
}
