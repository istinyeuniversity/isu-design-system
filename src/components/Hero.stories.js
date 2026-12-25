export default {
  title: 'Layout/Hero',
  id: 'components-hero',
};

// Worst case for the text: a photo that is white everywhere.
const WHITE_PHOTO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='400'%3E%3Crect width='800' height='400' fill='white'/%3E%3C/svg%3E";
const PHOTO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='400'%3E%3Crect width='800' height='400' fill='%23a9d3ee'/%3E%3Cpath d='M80 400V170h220V90h260v310z' fill='%23f5efe4'/%3E%3Cpath d='M330 130h200v40H330zm0 80h200v40H330zm0 80h200v40H330zM110 210h160v40H110zm0 80h160v40H110z' fill='%234a6076'/%3E%3C/svg%3E";

const hero = (src) => `<section class="isu-hero" data-theme="dark" style="padding: 6rem 2rem 2rem; border-radius: 0.75rem">
  <img class="isu-hero-image" src="${src}" alt="">
  <span class="isu-badge isu-badge-secondary isu-badge-md">Proje Yönetimi</span>
  <h1 class="isu-heading-2">Tüm projeler tek yerde</h1>
  <p class="isu-body">Planla, izle ve raporla.</p>
  <p class="isu-caption-sm">© İstinye Üniversitesi</p>
</section>`;

export const OverPhoto = () => hero(PHOTO);
export const OverWhitePhoto = () => hero(WHITE_PHOTO);
