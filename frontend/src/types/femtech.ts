export interface CyclePeriodEntry {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  createdAt?: string;
  updatedAt?: string;
}

export interface CycleRecordPayload {
  startDate: string;
  endDate: string;
}

export interface CycleRecordsListData {
  records: CyclePeriodEntry[];
}

export interface CycleRecordItemData {
  record: CyclePeriodEntry;
}

export interface CycleRecordDeleteData {
  id: string;
  deleted: boolean;
}
