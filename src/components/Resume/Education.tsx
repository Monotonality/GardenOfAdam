import type { Degree as DegreeType } from '@/data/resume/degrees';

import Degree from './Education/Degree';

interface EducationProps {
  data: DegreeType[];
}

function sortKey(degree: DegreeType): string {
  return degree.endDate ?? degree.startDate ?? `${degree.year}-12-31`;
}

export default function Education({ data }: EducationProps) {
  const sorted = [...data].sort((a, b) => sortKey(b).localeCompare(sortKey(a)));

  return (
    <div className="education">
      <div className="title">
        <h2>Education</h2>
      </div>
      {sorted.map((degree) => (
        <Degree data={degree} key={`${degree.school}-${degree.year}`} />
      ))}
    </div>
  );
}
