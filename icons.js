/* Simple line icons for the concern boxes (drawn for this site; free to reuse).
 * Each value is the inside of a 32x32 SVG. To give a new concern an icon,
 * add an entry here with the same id as the concern in concerns.js. */
window.ICONS = {
  // chat bubble with a little face: kids and chatbots
  kids: '<path d="M6 7.5h20a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5H14l-6 4.5v-4.5H6A2.5 2.5 0 0 1 3.5 20V10A2.5 2.5 0 0 1 6 7.5z"/><circle cx="12" cy="14" r="1.2" fill="currentColor" stroke="none"/><circle cx="20" cy="14" r="1.2" fill="currentColor" stroke="none"/><path d="M12.5 18c1.9 1.6 5.1 1.6 7 0"/>',
  // building with a lightning bolt: data centers and power bills
  datacenters: '<rect x="4.5" y="6" width="15" height="21" rx="1.5"/><path d="M8 10.5h8M8 14.5h8M8 18.5h8"/><path d="M4.5 27h23"/><path d="M24.5 6l-3 6.5h4l-3.5 7.5"/>',
  // shield with a check: safety testing
  safety: '<path d="M16 3.5l10 3.8v7.4c0 6.4-4.2 11.4-10 13.8C10.2 26.1 6 21.1 6 14.7V7.3z"/><path d="M11.2 15.8l3.4 3.4 6.4-6.6"/>',
  // briefcase: jobs
  jobs: '<rect x="3.5" y="10" width="25" height="16" rx="2"/><path d="M11.5 10V7.5A2 2 0 0 1 13.5 5.5h5a2 2 0 0 1 2 2V10"/><path d="M3.5 17h25"/><path d="M14 17v2.5h4V17"/>',
  // a person and a dashed copy: deepfakes
  deepfakes: '<circle cx="12" cy="11" r="4.5"/><path d="M3.5 27c.8-4.8 4.2-7.5 8.5-7.5s7.7 2.7 8.5 7.5"/><circle cx="21" cy="10" r="4.5" stroke-dasharray="2.2 2.2"/><path d="M22.5 19.6c3.2.6 5.3 3.1 6 6.9" stroke-dasharray="2.2 2.2"/>',
  // scales: fairness and civil rights
  civilrights: '<path d="M16 4.5v22M10 26.5h12"/><path d="M6 9.5h20"/><path d="M16 6.5v3"/><path d="M6 9.5l-3.5 8a3.6 3.6 0 0 0 7 0z"/><path d="M26 9.5l-3.5 8a3.6 3.6 0 0 0 7 0z"/>',
  // folded map with a pin: state laws
  states: '<path d="M3.5 8l7-2.5 11 3 7-2.5v18.5l-7 2.5-11-3-7 2.5z"/><path d="M10.5 5.5v18.5M21.5 8.5V27"/><path d="M16 18.5s-3.2-3.4-3.2-5.7a3.2 3.2 0 0 1 6.4 0c0 2.3-3.2 5.7-3.2 5.7z" class="knock"/><circle cx="16" cy="12.8" r="1" fill="currentColor" stroke="none"/>',
  // padlock: national security
  natsec: '<rect x="6" y="14" width="20" height="13.5" rx="2"/><path d="M10.5 14V10a5.5 5.5 0 0 1 11 0v4"/><circle cx="16" cy="20" r="1.8"/><path d="M16 21.8v2.2"/>',
  // megaphone: act now
  actnow: '<path d="M4 13v6h4l11 6V7L8 13z"/><path d="M8 19l1.5 7h3.5l-1.3-6"/><path d="M23.5 12.5a5 5 0 0 1 0 7M26.5 9.5a9.5 9.5 0 0 1 0 13"/>'
};
