// Verified Bikram Sambat (BS) month day counts for 2075 BS (2018 AD) through 2090 BS (2034 AD)
const BS_MONTH_DAYS: Record<number, number[]> = {
  2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2078: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2082: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 29, 30, 31],
  2085: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2086: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2087: [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30],
  2088: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2089: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2090: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
};

export const BS_MONTHS_EN = [
  'Baisakh',
  'Jestha',
  'Ashadh',
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
];

export const BS_MONTHS_NE = [
  'वैशाख',
  'जेठ',
  'असार',
  'साउन',
  'भदौ',
  'असोज',
  'कात्तिक',
  'मंसिर',
  'पुस',
  'माघ',
  'फागुन',
  'चैत',
];

// Anchor: 2075-01-01 BS == 2018-04-14 AD
const ANCHOR_AD_MS = Date.UTC(2018, 3, 14);
const DAY_MS = 24 * 60 * 60 * 1000;

export function adToBs(adDateStr: string): string {
  if (!adDateStr) return '';
  const parts = adDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const targetMs = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  let diffDays = Math.floor((targetMs - ANCHOR_AD_MS) / DAY_MS);

  if (diffDays < 0) return '';

  for (let year = 2075; year <= 2090; year++) {
    const months = BS_MONTH_DAYS[year];
    for (let m = 0; m < 12; m++) {
      if (diffDays < months[m]) {
        const day = diffDays + 1;
        return `${year}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      }
      diffDays -= months[m];
    }
  }
  return '';
}

export function formatBsReadable(bsStr: string, lang: 'en' | 'ne' = 'en'): string {
  const parts = bsStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return bsStr;
  const [y, m, d] = parts;
  const name = lang === 'ne' ? BS_MONTHS_NE[m - 1] : BS_MONTHS_EN[m - 1];
  if (!name) return bsStr;
  return `${d} ${name} ${y} BS`;
}

export function bsToAd(bsStr: string): string {
  const parts = bsStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return '';
  const [ty, tm, td] = parts;
  if (!BS_MONTH_DAYS[ty] || tm < 1 || tm > 12 || td < 1 || td > BS_MONTH_DAYS[ty][tm - 1]) {
    return '';
  }
  let days = 0;
  for (let y = 2075; y < ty; y++) {
    days += BS_MONTH_DAYS[y].reduce((a, b) => a + b, 0);
  }
  for (let m = 0; m < tm - 1; m++) {
    days += BS_MONTH_DAYS[ty][m];
  }
  days += td - 1;
  const dt = new Date(ANCHOR_AD_MS + days * DAY_MS);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayAd(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function formatNpr(amount: number): string {
  if (!Number.isFinite(amount)) return 'NPR 0';
  return `NPR ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(amount)}`;
}

// NEB Nepal Letter Grading System (standard 4.0 GPA scale)
export function calculateNebGrade(percentage: number): { grade: string; gpa: number; remarks: string } {
  if (percentage >= 90) return { grade: 'A+', gpa: 4.0, remarks: 'Outstanding' };
  if (percentage >= 80) return { grade: 'A', gpa: 3.6, remarks: 'Excellent' };
  if (percentage >= 70) return { grade: 'B+', gpa: 3.2, remarks: 'Very Good' };
  if (percentage >= 60) return { grade: 'B', gpa: 2.8, remarks: 'Good' };
  if (percentage >= 50) return { grade: 'C+', gpa: 2.4, remarks: 'Satisfactory' };
  if (percentage >= 40) return { grade: 'C', gpa: 2.0, remarks: 'Acceptable' };
  if (percentage >= 35) return { grade: 'D', gpa: 1.6, remarks: 'Basic' };
  return { grade: 'NG', gpa: 0.0, remarks: 'Non-Graded' };
}

export const NEPAL_PROVINCES = [
  'Koshi Province',
  'Madhesh Province',
  'Bagmati Province',
  'Gandaki Province',
  'Lumbini Province',
  'Karnali Province',
  'Sudurpashchim Province',
];
