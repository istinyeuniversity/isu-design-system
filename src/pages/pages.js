export const ACTION_TEXTS = {
  tr: { home: 'Ana sayfaya dön', back: 'Geri dön', reload: 'Tekrar dene' },
  en: { home: 'Go to home page', back: 'Go back', reload: 'Try again' },
};

/**
 * Error pages built from src/pages/page.html. `actions[0]` is the filled
 * (primary) button. Texts are generic: the same file serves every app.
 */
export const ERROR_PAGES = {
  404: {
    actions: ['home', 'back'],
    tr: {
      htmlTitle: 'Sayfa bulunamadı · İstinye Üniversitesi',
      title: 'Sayfa bulunamadı',
      description: 'Aradığınız sayfa taşınmış, kaldırılmış ya da hiç var olmamış olabilir. Adresi kontrol edin veya ana sayfaya dönün.',
    },
    en: {
      htmlTitle: 'Page not found · Istinye University',
      title: 'Page not found',
      description: 'The page you are looking for may have been moved or removed, or it never existed. Check the address or go to the home page.',
    },
  },
  403: {
    actions: ['home', 'back'],
    tr: {
      htmlTitle: 'Erişim izni yok · İstinye Üniversitesi',
      title: 'Bu sayfaya erişim izniniz yok',
      description: 'Bu sayfayı görüntüleme yetkiniz bulunmuyor. Erişmeniz gerektiğini düşünüyorsanız sistem yöneticinize başvurun.',
    },
    en: {
      htmlTitle: 'Access denied · Istinye University',
      title: "You don't have access to this page",
      description: "You don't have permission to view this page. If you think you should, contact your system administrator.",
    },
  },
  500: {
    actions: ['reload', 'home'],
    tr: {
      htmlTitle: 'Bir hata oluştu · İstinye Üniversitesi',
      title: 'Bir şeyler ters gitti',
      description: 'Beklenmeyen bir hata oluştu. Birkaç dakika sonra tekrar deneyin; sorun devam ederse sistem yöneticinize başvurun.',
    },
    en: {
      htmlTitle: 'Something went wrong · Istinye University',
      title: 'Something went wrong',
      description: 'An unexpected error occurred. Try again in a few minutes; if the problem continues, contact your system administrator.',
    },
  },
};

export const MAINTENANCE = {
  tr: {
    htmlTitle: 'Bakım çalışması · İstinye Üniversitesi',
    status: 'Güncelleme yapılıyor',
    title: 'Kısa bir bakım çalışması yapıyoruz',
    description: 'Sistem şu anda güncelleniyor. Birkaç dakika içinde yeniden hizmetinizde olacağız.',
    progress: 'Güncelleme sürüyor',
    retryIn: 'Otomatik yenileme:', seconds: 'sn', retry: 'Şimdi dene', checking: 'Kontrol ediliyor…'
  },
  en: {
    htmlTitle: 'Maintenance · Istinye University',
    status: 'Update in progress',
    title: "We'll be back shortly",
    description: 'The system is being updated. We will be back in a few minutes.',
    progress: 'Update in progress',
    retryIn: 'Auto refresh in', seconds: 's', retry: 'Try now', checking: 'Checking…'
  }
};
