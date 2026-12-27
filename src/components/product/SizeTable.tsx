import { sizeChart } from "@/lib/store-config";
import styles from "./product.module.css";

export function SizeTable() {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className="visually-hidden">Body measurements in centimetres</caption>
        <thead><tr><th scope="col">Size</th><th scope="col">UK</th><th scope="col">Chest (cm)</th><th scope="col">Waist (cm)</th><th scope="col">Hips (cm)</th></tr></thead>
        <tbody>{sizeChart.map((row) => <tr key={row.size}><th scope="row">{row.size}</th><td>{row.uk}</td><td>{row.chest}</td><td>{row.waist}</td><td>{row.hips}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
