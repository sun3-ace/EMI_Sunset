"""
One-time migration script: converts EMI_DB_1460_Type_Name_Fixed.xlsx
(sheet 'Total Clients (ALL)') into Clients.csv and Collections_Legacy.csv
matching docs/Schema.md, using only Python standard library.
"""

import csv
import datetime
import os
import zipfile
import xml.etree.ElementTree as ET

NS = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
EXCEL_EPOCH = datetime.date(1899, 12, 30)


def excel_serial_to_iso(val: str) -> str:
    if not val:
        return ""
    try:
        num = float(val)
        if num > 20000:
            return (EXCEL_EPOCH + datetime.timedelta(days=int(num))).isoformat()
    except ValueError:
        pass
    return str(val).strip()


def col_letters_to_index(ref: str) -> int:
    letters = "".join(ch for ch in ref if ch.isalpha())
    idx = 0
    for ch in letters:
        idx = idx * 26 + (ord(ch.upper()) - ord("A") + 1)
    return idx - 1


def read_xlsx_rows(path: str):
    with zipfile.ZipFile(path) as z:
        ss = []
        if "xl/sharedStrings.xml" in z.namelist():
            ss_root = ET.fromstring(z.read("xl/sharedStrings.xml"))
            ss = ["".join(si.itertext()) for si in ss_root.iter(NS + "si")]

        sh_root = ET.fromstring(z.read("xl/worksheets/sheet1.xml"))
        for row in sh_root.iter(NS + "row"):
            cells = {}
            max_idx = 0
            for c in row.iter(NS + "c"):
                ref = c.attrib.get("r", "")
                idx = col_letters_to_index(ref) if ref else len(cells)
                max_idx = max(max_idx, idx)
                v = c.find(NS + "v")
                if v is None or v.text is None:
                    cells[idx] = ""
                elif c.attrib.get("t") == "s":
                    cells[idx] = ss[int(v.text)]
                else:
                    cells[idx] = v.text
            yield [cells.get(i, "") for i in range(max_idx + 1)]


def main():
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    xlsx_path = os.path.join(base_dir, "EMI_DB_1460_Type_Name_Fixed.xlsx")
    out_dir = os.path.join(base_dir, "backend", "migration", "output")
    os.makedirs(out_dir, exist_ok=True)

    rows = list(read_xlsx_rows(xlsx_path))
    headers = [h.strip() for h in rows[3]]  # Row 4 is header
    data_rows = rows[4:]

    clients_headers = [
        "c_id", "s_no", "lead_source", "registration_date", "client_name",
        "mobile_no", "dob", "profession", "home_district", "do_name", "division",
        "type", "project_name", "share_qty", "sales_price", "total_deposit",
        "dues", "emi_amount", "emi_date", "last_deposited_date", "status",
        "remark", "nominee_1_name", "nominee_1_dob", "nominee_1_relation",
        "nominee_2_name", "nominee_2_dob", "nominee_2_relation"
    ]

    collections_headers = [
        "tx_id", "c_id", "amount", "payment_date", "method", "reference",
        "remarks", "collected_by", "status", "record_timestamp",
        "verified_by", "verification_timestamp"
    ]

    monthly_cols = [(i, h) for i, h in enumerate(headers) if h.endswith("Deposited")]

    clients_count = 0
    tx_count = 0
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()

    with open(os.path.join(out_dir, "Clients.csv"), "w", newline="", encoding="utf-8") as cf, \
         open(os.path.join(out_dir, "Collections_Legacy.csv"), "w", newline="", encoding="utf-8") as txf:

        cw = csv.writer(cf)
        txw = csv.writer(txf)
        cw.writerow(clients_headers)
        txw.writerow(collections_headers)

        for r in data_rows:
            if len(r) < 5 or not str(r[3]).strip():
                continue  # skip empty rows without C. ID

            def get(idx):
                return r[idx].strip() if idx < len(r) and r[idx] is not None else ""

            c_id = get(3)
            cw.writerow([
                c_id, get(0), get(1), excel_serial_to_iso(get(2)), get(4),
                get(5), excel_serial_to_iso(get(41)), get(42), get(43), get(6), get(7),
                get(8), get(9), get(10), get(11), get(12),
                get(13), get(39), get(40), excel_serial_to_iso(get(36)), get(37),
                get(38), get(44), excel_serial_to_iso(get(45)), get(46),
                get(47), excel_serial_to_iso(get(48)), get(49)
            ])
            clients_count += 1

            for col_idx, col_name in monthly_cols:
                amt_raw = get(col_idx)
                if not amt_raw:
                    continue
                try:
                    amt = float(amt_raw)
                except ValueError:
                    continue
                if amt <= 0:
                    continue
                tx_count += 1
                tx_id = f"LEG-{c_id}-{col_name.split()[0]}"
                txw.writerow([
                    tx_id, c_id, amt, "", "Legacy Import", col_name,
                    "Imported from Excel", get(6), "Verified", now_iso,
                    "SYSTEM_MIGRATION", now_iso
                ])

    print(f"Exported {clients_count} clients -> {os.path.join(out_dir, 'Clients.csv')}")
    print(f"Exported {tx_count} legacy collections -> {os.path.join(out_dir, 'Collections_Legacy.csv')}")


if __name__ == "__main__":
    main()
