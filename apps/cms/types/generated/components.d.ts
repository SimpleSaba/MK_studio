import type { Schema, Struct } from '@strapi/strapi';

export interface ProjectRoom extends Struct.ComponentSchema {
  collectionName: 'components_project_rooms';
  info: {
    description: "A room of the project: its photos are shown in a carousel with a 'See all photos' viewer";
    displayName: 'Room';
    icon: 'house';
  };
  attributes: {
    carouselImages: Schema.Attribute.Media<'images', true> &
      Schema.Attribute.Required;
    customTitleEn: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 60;
      }>;
    customTitleKa: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 60;
      }>;
    moreImages: Schema.Attribute.Media<'images', true>;
    roomType: Schema.Attribute.Enumeration<
      [
        'living_room',
        'kitchen',
        'dining_room',
        'bedroom',
        'kids_room',
        'bathroom',
        'hallway',
        'office',
        'terrace',
        'exterior',
        'other',
      ]
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'living_room'>;
  };
}

export interface ProjectService extends Struct.ComponentSchema {
  collectionName: 'components_project_service';
  info: {
    displayName: 'Service';
    icon: 'hammer';
  };
  attributes: {
    service: Schema.Attribute.Enumeration<
      ['architecture', 'interior', 'renovation', 'landscape']
    > &
      Schema.Attribute.Required;
  };
}

export interface SharedAchievement extends Struct.ComponentSchema {
  collectionName: 'components_shared_achievement';
  info: {
    description: 'Award, publication, certificate or talk';
    displayName: 'Achievement';
    icon: 'medal';
  };
  attributes: {
    organisation: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    type: Schema.Attribute.Enumeration<
      ['award', 'publication', 'certificate', 'talk']
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'award'>;
    url: Schema.Attribute.String;
    year: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          max: 2100;
          min: 1950;
        },
        number
      >;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seo';
  info: {
    displayName: 'SEO';
    icon: 'search';
  };
  attributes: {
    metaDescription: Schema.Attribute.Text &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 160;
      }>;
    metaTitle: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 70;
      }>;
    ogImage: Schema.Attribute.Media<'images'>;
  };
}

export interface SharedSocialLink extends Struct.ComponentSchema {
  collectionName: 'components_shared_social_link';
  info: {
    displayName: 'Social link';
    icon: 'link';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedTextItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_text_item';
  info: {
    displayName: 'Title + text';
    icon: 'bulletList';
  };
  attributes: {
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'project.room': ProjectRoom;
      'project.service': ProjectService;
      'shared.achievement': SharedAchievement;
      'shared.seo': SharedSeo;
      'shared.social-link': SharedSocialLink;
      'shared.text-item': SharedTextItem;
    }
  }
}
