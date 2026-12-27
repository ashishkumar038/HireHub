
const cleanSkills = (skills = []) => {
  return skills
    .filter((skill) => typeof skill === "string")
    .map((skill) => skill.trim())
    .filter((skill) => skill.length > 0);
};

const getSkillMatch = (jobSkills = [], candidateSkills = []) => {
  // Remove duplicate job skills (case-insensitive)
  const uniqueJobSkills = [
    ...new Map(
      cleanSkills(jobSkills).map((skill) => [
        skill.toLowerCase(),
        skill,
      ])
    ).values(),
  ];

  // Convert candidate skills into a Set for easy comparison
  const candidateSkillSet = new Set(
    cleanSkills(candidateSkills).map((skill) =>
      skill.toLowerCase()
    )
  );

  // Find matched skills
  const matchedSkills = uniqueJobSkills.filter((skill) =>
    candidateSkillSet.has(skill.toLowerCase())
  );

  // Find missing skills
  const missingSkills = uniqueJobSkills.filter(
    (skill) => !candidateSkillSet.has(skill.toLowerCase())
  );

  return {
    matchedSkills,
    missingSkills,
  };
};

export default getSkillMatch;
