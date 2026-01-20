const formatDate = (d) => {
  if (!d) return '';
  try {
    const dt = new Date(d);
    if (isNaN(dt)) return d.split('T')[0];
    return dt.toLocaleDateString();
  } catch (e) {
    return (d && d.split ? d.split('T')[0] : d) || '';
  }
};

export default formatDate;