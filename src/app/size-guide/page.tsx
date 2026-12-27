import type { Metadata } from "next";
import styles from "@/components/content/content.module.css";
import { SizeTable } from "@/components/product/SizeTable";

export const metadata: Metadata = { title: "Size guide", description: "Body measurements for every House of Colors size, and how to measure yourself." };

export default function SizeGuidePage() {
  return (
    <article className={`container page ${styles.doc}`}>
      <h1 className="display page-title">Size guide</h1>
      <p>These are body measurements, not garment measurements. If you fall between two sizes, take the larger one for more room or the smaller one for a closer fit.</p>
      <SizeTable />
      <h2>How to measure</h2>
      <ul>
        <li><strong>Chest:</strong> around the fullest part, with the tape level under your arms.</li>
        <li><strong>Waist:</strong> around the narrowest part, usually just above the navel.</li>
        <li><strong>Hips:</strong> around the fullest part, with your feet together.</li>
      </ul>
      <h2>Our fits</h2>
      <ul>
        <li><strong>Boxy:</strong> straight and roomy, with a dropped shoulder.</li>
        <li><strong>Relaxed:</strong> easy through the body, made to move.</li>
        <li><strong>Tailored:</strong> follows your shape, with some structure.</li>
        <li><strong>Fitted:</strong> sits close to the body.</li>
      </ul>
    </article>
  );
}
