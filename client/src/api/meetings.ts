import { ApiResponse, Meeting, MeetingDetail, MeetingInvitation, MyMeetingInvitation, PagedResponse, RsvpAnswer } from '../types';
import { apiClient } from './client';

export async function fetchMeetings(projectId: string, page: number): Promise<PagedResponse<Meeting>> {
  const response = await apiClient.get<PagedResponse<Meeting>>(`/projects/${projectId}/meetings`, { params: { page } });
  return response.data;
}

export async function createMeeting(projectId: string, payload: Record<string, unknown>): Promise<Meeting> {
  const response = await apiClient.post<ApiResponse<Meeting>>(`/projects/${projectId}/meetings`, payload);
  return response.data.data;
}

export async function updateMeeting(id: string, payload: Record<string, unknown>): Promise<Meeting> {
  const response = await apiClient.patch<ApiResponse<Meeting>>(`/meetings/${id}`, payload);
  return response.data.data;
}

export async function deleteMeeting(id: string): Promise<void> {
  await apiClient.delete(`/meetings/${id}`);
}

export async function fetchMeetingDetail(id: string): Promise<MeetingDetail> {
  const response = await apiClient.get<ApiResponse<MeetingDetail>>(`/meetings/${id}`);
  return response.data.data;
}

export async function fetchMyMeetings(page = 1): Promise<PagedResponse<MyMeetingInvitation>> {
  const response = await apiClient.get<PagedResponse<MyMeetingInvitation>>('/meetings/mine', { params: { page } });
  return response.data;
}

export async function inviteAttendee(meetingId: string, userId: string): Promise<MeetingInvitation> {
  const response = await apiClient.post<ApiResponse<MeetingInvitation>>(`/meetings/${meetingId}/invitations`, { userId });
  return response.data.data;
}

export async function removeAttendee(meetingId: string, userId: string): Promise<void> {
  await apiClient.delete(`/meetings/${meetingId}/invitations/${userId}`);
}

export async function setRsvp(meetingId: string, answer: RsvpAnswer): Promise<MeetingInvitation> {
  const response = await apiClient.put<ApiResponse<MeetingInvitation>>(`/meetings/${meetingId}/rsvp`, { answer });
  return response.data.data;
}
