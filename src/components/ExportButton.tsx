import * as XLSX from "xlsx";
import { useTracker } from "../state/tracker-context";

export function ExportButton() {
  const { state } = useTracker();
  const { people, techs } = state;

  const handleExport = () => {
    const exportData = people.map((p) => {
      const tech = techs.find((t) => t.id === p.techId);
      return {
        Name: p.name,
        Desk: p.desk,
        Tech: tech ? tech.name : "Unassigned",
        Status: p.status,
        Notes: p.notes,
        "Last Updated": new Date(p.updated).toLocaleString(),
      };
    });

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employees");
    const date = new Date().toISOString().split("T")[0];
    XLSX.writeFile(wb, `Vaughan_Refresh_${date}.xlsx`);
  };

  return (
    <button
      onClick={handleExport}
      className="btn-primary"
      style={{ marginBottom: "1rem" }}
    >
      ⬇️ Export to Excel
    </button>
  );
}
