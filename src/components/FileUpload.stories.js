import { currentLocale } from '../js/config.js';
import { createFileUpload } from './FileUpload.js';

export default {
  title: 'Forms/File Upload',
  id: 'components-fileupload',
  argTypes: {
    icon: { control: 'text' },
    text: { control: 'text' },
    hint: { control: 'text' },
  },
};

const Template = args => createFileUpload(args);

export const Default = Template.bind({});
Default.args = {
  accept: '.pdf,.doc', maxSize: 20 * 1024 * 1024,
  icon: '📄',
  text: 'Dosyanızı seçin',
  hint: 'PDF veya DOC, max 20MB',
};

export const ImageUpload = Template.bind({});
ImageUpload.args = {
  accept: 'image/jpeg,image/png,image/gif', maxSize: 10 * 1024 * 1024,
  icon: '🖼️',
  text: 'Resim yükleyin',
  hint: 'JPG, PNG veya GIF, max 10MB',
};

export const DocumentUpload = Template.bind({});
DocumentUpload.args = {
  accept: '.pdf,.doc,.docx', maxSize: 50 * 1024 * 1024,
  icon: '📎',
  text: 'Belge yükleyin',
  hint: 'PDF, DOC, DOCX, max 50MB',
};

export const MultipleFiles = Template.bind({});
MultipleFiles.args = {
  multiple: true,
  icon: '📁',
  text: 'Dosyalarınızı seçin',
  hint: 'Birden fazla dosya seçebilirsiniz',
};

export const Disabled = () => createFileUpload({ disabled: true });

export const ApplicationDocuments = () => {
  const upload = createFileUpload({
    name: 'attachments', accept: '.pdf', multiple: true, maxFiles: 3, maxSize: 5 * 1024 * 1024,
    hint: 'En fazla 3 PDF, dosya başına 5 MB',
    onFilesChange(files) {
      files.forEach((file, index) => {
        if (index === 1) upload.setError(file, 'Yüklenemedi. Lütfen tekrar deneyin.');
        else upload.setProgress(file, 65);
      });
    },
  });
  return upload;
};

export const CustomValidation = () => {
  const en = currentLocale('tr') === 'en';
  return createFileUpload({
    multiple: true, accept: '.pdf', maxFiles: 5, maxSize: 5 * 1024 ** 2,
    hint: en ? 'Up to 5 unique, non-empty PDFs, 5 MB each' : 'En fazla 5 farklı, boş olmayan PDF, her biri 5 MB',
    validateFile(file, accepted) {
      if (!file.size) return en ? 'Empty file' : 'Boş dosya';
      if (accepted.some(item => item.name === file.name)) return en ? 'Duplicate name' : 'Yinelenen ad';
    },
  });
};
