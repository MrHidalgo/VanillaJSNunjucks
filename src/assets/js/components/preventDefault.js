/**
 * Prevents default navigation for anchor tags with href="#".
 */
export default function PreventDefault() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href="#"]');
    if (link) e.preventDefault();
  });
}
