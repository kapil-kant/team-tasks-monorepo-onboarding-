export interface ProjectSection {
  label: string;
  path: string;
}

export const PROJECT_SECTIONS: ProjectSection[] = [
  { label: 'Milestones', path: 'milestones' },
  { label: 'Risks', path: 'risks' },
  { label: 'ProjectDocuments', path: 'documents' },
  { label: 'Time Entries', path: 'time-entries' },
  { label: 'Sprints', path: 'sprints' },
  { label: 'Meetings', path: 'meetings' },
  { label: 'Checklist Items', path: 'checklist-items' },
  { label: 'Expenses', path: 'expenses' },
  { label: 'Decisions', path: 'decisions' },
  { label: 'Releases', path: 'releases' },
];
