import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface HearingEvent {
    eventId: string;
    hearingDate: Time;
    createdAt: Time;
    caseId: string;
    outcome?: string;
    purpose: string;
    nextDate?: Time;
}
export interface ExportResponse {
    hearingEvents: Array<HearingEvent>;
    courtCases: Array<CourtCase>;
}
export type Time = bigint;
export interface CourtCase {
    status: string;
    title: string;
    clientName: string;
    caseNumber: string;
    caseType: string;
    createdAt: Time;
    nextHearingDate?: Time;
    opposingParty: string;
    cnrNumber?: string;
    updatedAt: Time;
    stage: string;
    notes?: string;
    caseId: string;
    filingDate: Time;
    courtName: string;
    hearingEventIds: Array<string>;
}
export interface UserProfile {
    name: string;
    email?: string;
    phone?: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addHearingEvent(event: HearingEvent): Promise<string>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCase(courtCase: CourtCase): Promise<string>;
    deleteCase(caseId: string): Promise<void>;
    deleteHearingEvent(eventId: string): Promise<void>;
    export_(): Promise<ExportResponse>;
    getAllCases(): Promise<Array<CourtCase>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCase(caseId: string): Promise<CourtCase | null>;
    getHearingEvent(eventId: string): Promise<HearingEvent | null>;
    getHearingsForCase(caseId: string): Promise<Array<HearingEvent>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCase(updatedCase: CourtCase): Promise<void>;
    updateHearingEvent(updatedEvent: HearingEvent): Promise<void>;
}
