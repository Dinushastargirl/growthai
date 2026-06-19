import { createClient } from "@supabase/supabase-js";
import type { AnalysisResult, BusinessSize, Industry } from "@/types/analysis";

export interface DiagnosisRecord {
  id: string;
  businessName: string;
  industry: Industry;
  businessSize: BusinessSize;
  answers: Record<string, string>;
  result: AnalysisResult;
  createdAt: string;
}

const LOCAL_STORAGE_KEY = "growth-diagnosis-ai-history";

// 1. Local Storage Fallback Implementation
class LocalStorageDbService {
  async getDiagnoses(): Promise<DiagnosisRecord[]> {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored) as DiagnosisRecord[];
      // Sort newest first
      return parsed.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (e) {
      console.error("Failed to read from local storage database", e);
      return [];
    }
  }

  async getDiagnosisById(id: string): Promise<DiagnosisRecord | null> {
    const list = await this.getDiagnoses();
    return list.find((item) => item.id === id) || null;
  }

  async saveDiagnosis(
    record: Omit<DiagnosisRecord, "id" | "createdAt">
  ): Promise<DiagnosisRecord> {
    if (typeof window === "undefined") {
      throw new Error("Cannot save diagnosis on server-side local storage");
    }

    const list = await this.getDiagnoses();
    const newRecord: DiagnosisRecord = {
      ...record,
      id: Math.random().toString(36).substring(2, 11) + Date.now().toString(36),
      createdAt: new Date().toISOString(),
    };

    list.unshift(newRecord); // Add to beginning
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
    return newRecord;
  }

  async deleteDiagnosis(id: string): Promise<boolean> {
    if (typeof window === "undefined") return false;
    const list = await this.getDiagnoses();
    const filtered = list.filter((item) => item.id !== id);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
    return true;
  }
}

// 2. Supabase DB Implementation
class SupabaseDbService {
  private supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  private supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  private client = createClient(this.supabaseUrl, this.supabaseAnonKey);

  async getDiagnoses(): Promise<DiagnosisRecord[]> {
    try {
      const { data, error } = await this.client
        .from("diagnoses")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (!data) return [];

      return data.map(this.mapRowToRecord);
    } catch (e) {
      console.error("Supabase getDiagnoses error:", e);
      // Fallback to local storage if query fails
      return new LocalStorageDbService().getDiagnoses();
    }
  }

  async getDiagnosisById(id: string): Promise<DiagnosisRecord | null> {
    try {
      const { data, error } = await this.client
        .from("diagnoses")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      if (!data) return null;

      return this.mapRowToRecord(data);
    } catch (e) {
      console.error(`Supabase getDiagnosisById (${id}) error:`, e);
      return new LocalStorageDbService().getDiagnosisById(id);
    }
  }

  async saveDiagnosis(
    record: Omit<DiagnosisRecord, "id" | "createdAt">
  ): Promise<DiagnosisRecord> {
    try {
      const row = {
        business_name: record.businessName,
        industry: record.industry,
        employee_size: record.businessSize,
        answers: record.answers,
        result: record.result,
      };

      const { data, error } = await this.client
        .from("diagnoses")
        .insert([row])
        .select()
        .single();

      if (error) throw error;
      return this.mapRowToRecord(data);
    } catch (e) {
      console.error("Supabase saveDiagnosis error:", e);
      // Fallback to saving in local storage if cloud database is not available
      return new LocalStorageDbService().saveDiagnosis(record);
    }
  }

  async deleteDiagnosis(id: string): Promise<boolean> {
    try {
      const { error } = await this.client.from("diagnoses").delete().eq("id", id);
      if (error) throw error;
      return true;
    } catch (e) {
      console.error(`Supabase deleteDiagnosis (${id}) error:`, e);
      return new LocalStorageDbService().deleteDiagnosis(id);
    }
  }

  private mapRowToRecord(row: any): DiagnosisRecord {
    return {
      id: row.id,
      businessName: row.business_name || "",
      industry: row.industry as Industry,
      businessSize: row.employee_size as BusinessSize,
      answers: row.answers || {},
      result: row.result || {},
      createdAt: row.created_at || row.createdAt || new Date().toISOString(),
    };
  }
}

// 3. Conditional Client Exporter
const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  return url.trim().length > 0 && key.trim().length > 0;
};

export const getDbService = () => {
  if (isSupabaseConfigured()) {
    return new SupabaseDbService();
  }
  return new LocalStorageDbService();
};

export const isUsingCloudDb = () => {
  return isSupabaseConfigured();
};
