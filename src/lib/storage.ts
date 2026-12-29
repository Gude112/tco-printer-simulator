import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import type { FirebasePublicConfig } from "@/config/runtime";
import { getFirebaseServices } from "@/lib/firebase";
import type { SavedComparison } from "@/types/product";

const LOCAL_STORAGE_KEY = "tco_simulator_saved_comparisons_v1";

function readLocalComparisons(): SavedComparison[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedComparison[]) : [];
  } catch {
    return [];
  }
}

function writeLocalComparisons(items: SavedComparison[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ストレージ容量上限などのエラー時は静かにフォールバック
  }
}

function filterByCategory(
  items: SavedComparison[],
  categorySlug?: string
): SavedComparison[] {
  if (!categorySlug) return items;
  return items.filter(
    (item) => (item.categorySlug || "printers") === categorySlug
  );
}

export async function loadSavedComparisons(
  uid: string | null,
  firebaseConfig: FirebasePublicConfig | null = null,
  categorySlug?: string
): Promise<SavedComparison[]> {
  const services = getFirebaseServices(firebaseConfig);
  if (services && uid) {
    const colRef = collection(services.db, "users", uid, "comparisons");
    const q = query(colRef, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    const items = snapshot.docs.map((d) => d.data() as SavedComparison);
    return filterByCategory(items, categorySlug);
  }
  return filterByCategory(readLocalComparisons(), categorySlug);
}

export async function saveComparisonItem(
  item: SavedComparison,
  uid: string | null,
  firebaseConfig: FirebasePublicConfig | null = null,
  categorySlug?: string
): Promise<SavedComparison[]> {
  const services = getFirebaseServices(firebaseConfig);
  if (services && uid) {
    const docRef = doc(services.db, "users", uid, "comparisons", item.id);
    await setDoc(docRef, item);
    return loadSavedComparisons(uid, firebaseConfig, categorySlug);
  }

  const current = readLocalComparisons();
  const next = [item, ...current.filter((c) => c.id !== item.id)];
  writeLocalComparisons(next);
  return filterByCategory(next, categorySlug);
}

export async function deleteComparisonItem(
  id: string,
  uid: string | null,
  firebaseConfig: FirebasePublicConfig | null = null,
  categorySlug?: string
): Promise<SavedComparison[]> {
  const services = getFirebaseServices(firebaseConfig);
  if (services && uid) {
    const docRef = doc(services.db, "users", uid, "comparisons", id);
    await deleteDoc(docRef);
    return loadSavedComparisons(uid, firebaseConfig, categorySlug);
  }

  const current = readLocalComparisons();
  const next = current.filter((c) => c.id !== id);
  writeLocalComparisons(next);
  return filterByCategory(next, categorySlug);
}

export function buildComparisonId(
  productId: string,
  years: number,
  monthlyMonoPages: number,
  monthlyColorPages: number,
  electricityRate: number
): string {
  return `${productId}_${years}y_${monthlyMonoPages}m_${monthlyColorPages}c_${electricityRate}r`;
}

export function buildHumidifierComparisonId(
  productId: string,
  years: number,
  dailyHours: number,
  monthsPerYear: number,
  runMode: string,
  electricityRate: number
): string {
  return `hum_${productId}_${years}y_${dailyHours}h_${monthsPerYear}mo_${runMode}_${electricityRate}r`;
}

export function buildMicrowaveComparisonId(
  productId: string,
  years: number,
  usageFactor: number,
  electricityRate: number
): string {
  return `mw_${productId}_${years}y_${usageFactor.toFixed(1)}x_${electricityRate}r`;
}

export function buildEarbudsComparisonId(
  productId: string,
  years: number,
  dailyHours: number,
  cycleLife: number
): string {
  return `eb_${productId}_${years}y_${dailyHours.toFixed(1)}h_${cycleLife}c`;
}

export function buildVacuumComparisonId(
  productId: string,
  years: number,
  minutesPerDay: number,
  daysPerWeek: number,
  electricityRate: number
): string {
  return `vac_${productId}_${years}y_${minutesPerDay}m_${daysPerWeek}d_${electricityRate}r`;
}

export function buildAirconComparisonId(
  productId: string,
  years: number,
  usageFactor: number,
  electricityRate: number,
  includeInstallFee: boolean
): string {
  return `ac_${productId}_${years}y_${usageFactor.toFixed(1)}x_${electricityRate}r_${includeInstallFee ? "in" : "ex"}`;
}
