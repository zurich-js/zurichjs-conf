/**
 * What the public site shows about the edition: its frozen snapshot once the edition has
 * ended, the live database before that. Server only. Admin tools, emails and checkout
 * read the live data directly.
 */

import { edition } from '@/config/edition';
import communityPartners from '@/data/editions/2026/community-partners.json';
import program from '@/data/editions/2026/program.json';
import speakers from '@/data/editions/2026/speakers.json';
import sponsors from '@/data/editions/2026/sponsors.json';
import { getPublicCommunityPartners, type PublicCommunityPartner } from '@/lib/partnerships/public';
import { buildPublicProgramScheduleItems, getPublicScheduleRows } from '@/lib/program/schedule';
import { fetchPublicSpeakers, type PublicSpeakersResponse } from '@/lib/queries/speakers';
import { getPublicSponsors } from '@/lib/sponsorship/sponsors';
import type { PublicSpeaker } from '@/lib/types/cfp';
import type { PublicProgramScheduleItem } from '@/lib/types/program-schedule';
import type { PublicSponsor } from '@/lib/types/sponsorship';

export async function getPublishedSpeakers(): Promise<PublicSpeakersResponse> {
  if (!edition.hasEnded) return fetchPublicSpeakers();
  return { speakers: speakers as PublicSpeaker[], programSpeakerCount: speakers.length };
}

export async function getPublishedProgram(): Promise<PublicProgramScheduleItem[]> {
  if (edition.hasEnded) return program as PublicProgramScheduleItem[];
  const [live, rows] = await Promise.all([fetchPublicSpeakers(), getPublicScheduleRows()]);
  return buildPublicProgramScheduleItems(rows, live.speakers);
}

export async function getPublishedSponsors(): Promise<PublicSponsor[]> {
  return edition.hasEnded ? (sponsors as unknown as PublicSponsor[]) : getPublicSponsors();
}

export async function getPublishedCommunityPartners(): Promise<PublicCommunityPartner[]> {
  return edition.hasEnded ? communityPartners : getPublicCommunityPartners();
}
