export const mockAnalyticsSummary = {
  learningHours: 12.5,
  teachingHours: 8.5,
  totalHours: 21,
  completedSessions: 14,
  skillsLearned: 6,
  verifiedSkills: 2,
  fourWeekAvg: 5.1,
  weekly: [
    { day: 'Sun', hours: 0.5, sessions: 1 },
    { day: 'Mon', hours: 1.5, sessions: 2 },
    { day: 'Tue', hours: 2.5, sessions: 3 },
    { day: 'Wed', hours: 1.0, sessions: 1 },
    { day: 'Thu', hours: 3.0, sessions: 4 },
    { day: 'Fri', hours: 2.0, sessions: 2 },
    { day: 'Sat', hours: 3.5, sessions: 5 },
  ],
  monthly: [
    { label: 'Jul 27', hours: 2.5, sessions: 4, target: 4 },
    { label: 'Aug 3', hours: 3.5, sessions: 5, target: 4 },
    { label: 'Aug 10', hours: 4.0, sessions: 6, target: 4 },
    { label: 'Aug 17', hours: 3.0, sessions: 4, target: 4 },
    { label: 'Aug 24', hours: 5.5, sessions: 7, target: 4 },
    { label: 'Aug 31', hours: 6.0, sessions: 8, target: 4 },
    { label: 'Sep 7', hours: 4.5, sessions: 5, target: 4 },
    { label: 'Sep 14', hours: 5.5, sessions: 6, target: 4 },
  ],
};

export default mockAnalyticsSummary;