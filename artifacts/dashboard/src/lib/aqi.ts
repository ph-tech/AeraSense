export const getAqiColor = (category: string) => {
  switch (category) {
    case 'Good': return '#5cb85c';
    case 'Satisfactory': return '#a0c040';
    case 'Moderate': return '#f0a500';
    case 'Poor': return '#e06020';
    case 'Very Poor': return '#cc2020';
    case 'Severe': return '#7b0000';
    default: return '#888888';
  }
};

export const getAqiTextColor = (category: string) => {
  return '#ffffff';
};
