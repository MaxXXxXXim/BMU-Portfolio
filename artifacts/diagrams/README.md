# Діаграми вебпортфоліо

До [розділу 2.1 звіту](../report.md). Остаточне оформлення додатків [УТОЧНИТИ].

## Потоки даних

```mermaid
flowchart TD
  UTG["8 сторінок utg.ua"] -->|окремий запуск| F["fetch-sources.mjs"]
  F --> S["sources.json і 8 текстових знімків"]
  S --> R["Вступ і джерела 1–8 у звіті"]
  S -->|імена файлів| I["index.mjs перед dev і build"]
  D["Методичка та два шаблони"] -->|імена файлів| I
  I --> L[".local/documents.json"]
  P["photos/"] --> I
  I --> M["src/photos.json і копії в public/photos/"]
  M --> V["Збірка Vite"]
  J["React, TypeScript, projects.json та Art"] --> V
  V --> A["Статичне портфоліо"]
  A <--> B["localStorage"]
  A <--> E["Файл JSON без зображень"]
```

[Реєстр](../../practice-docs/sources.json) містить головну сторінку, розділи про компанію, її профіль, сервісні послуги, БМФ, контакти, канали зв’язку й новини. Браузер не завантажує ці джерела. Об’єкти та строки робіт БМУ-1 [УТОЧНИТИ].

## Додаток Б. Прецеденти

[Вихідний текст PlantUML](use-cases.puml). У демонстраційному режимі доступ до перегляду та редагування має один користувач без авторизації.

## Додаток Г. Модель даних

```mermaid
classDiagram
  class Project {
    +string id
    +string title
    +string location
    +string year
    +string status
    +string description
  }
  class GalleryItem {
    +boolean isPlaceholder
  }
  class Illustration {
    +isPlaceholder = true
  }
  class Photo {
    +isPlaceholder = false
    +string src
  }
  GalleryItem <|-- Illustration
  GalleryItem <|-- Photo
  Project "1" --> "1..*" GalleryItem : gallery
```

Схема відображає типи TypeScript. Функція `gallery` добирає спільні файли й файли з папки за ID. Якщо збігів немає, повертає один елемент `{isPlaceholder: true}`. Картка показує перший елемент, діалог — вибраний. Реальні фото не використовувалися з міркувань безпеки. Ознака належить зображенню й не записується до JSON проєктів.
