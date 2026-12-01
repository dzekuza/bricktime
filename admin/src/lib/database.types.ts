export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          category: Database["public"]["Enums"]["achievement_category"]
          color: string
          created_at: string
          description: string
          icon: string
          id: string
          label: string
          metric: string | null
          points: number
          threshold: number | null
        }
        Insert: {
          category: Database["public"]["Enums"]["achievement_category"]
          color: string
          created_at?: string
          description: string
          icon: string
          id: string
          label: string
          metric?: string | null
          points: number
          threshold?: number | null
        }
        Update: {
          category?: Database["public"]["Enums"]["achievement_category"]
          color?: string
          created_at?: string
          description?: string
          icon?: string
          id?: string
          label?: string
          metric?: string | null
          points?: number
          threshold?: number | null
        }
        Relationships: []
      }
      admin_assistant_actions: {
        Row: {
          admin_email: string | null
          admin_id: string
          args: Json
          created_at: string
          error: string | null
          id: string
          status: string
          summary: string
          tool: string
        }
        Insert: {
          admin_email?: string | null
          admin_id?: string
          args?: Json
          created_at?: string
          error?: string | null
          id?: string
          status: string
          summary: string
          tool: string
        }
        Update: {
          admin_email?: string | null
          admin_id?: string
          args?: Json
          created_at?: string
          error?: string | null
          id?: string
          status?: string
          summary?: string
          tool?: string
        }
        Relationships: []
      }
      admin_notifications: {
        Row: {
          attempts: number
          created_at: string
          dedupe_key: string
          id: string
          kind: string
          last_error: string | null
          payload: Json
          sent_at: string | null
          status: string
        }
        Insert: {
          attempts?: number
          created_at?: string
          dedupe_key: string
          id?: string
          kind: string
          last_error?: string | null
          payload?: Json
          sent_at?: string | null
          status?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          dedupe_key?: string
          id?: string
          kind?: string
          last_error?: string | null
          payload?: Json
          sent_at?: string | null
          status?: string
        }
        Relationships: []
      }
      articles: {
        Row: {
          body: string
          cover_image_url: string | null
          created_at: string
          excerpt: string
          id: number
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          body?: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string
          id?: never
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          cover_image_url?: string | null
          created_at?: string
          excerpt?: string
          id?: never
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      challenge_completions: {
        Row: {
          challenge_id: string
          completed_at: string
          id: string
          reward_granted: boolean
          subscriber_id: string
        }
        Insert: {
          challenge_id: string
          completed_at?: string
          id?: string
          reward_granted?: boolean
          subscriber_id: string
        }
        Update: {
          challenge_id?: string
          completed_at?: string
          id?: string
          reward_granted?: boolean
          subscriber_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "challenge_completions_challenge_id_fkey"
            columns: ["challenge_id"]
            isOneToOne: false
            referencedRelation: "challenges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_completions_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "challenge_completions_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_completions_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "challenge_completions_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "user_profile_view"
            referencedColumns: ["id"]
          },
        ]
      }
      challenges: {
        Row: {
          created_at: string
          description: string | null
          ends_at: string
          id: string
          is_active: boolean
          metric: string
          reward_image_url: string | null
          reward_label: string | null
          starts_at: string
          target_value: number
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          ends_at: string
          id?: string
          is_active?: boolean
          metric: string
          reward_image_url?: string | null
          reward_label?: string | null
          starts_at: string
          target_value: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          ends_at?: string
          id?: string
          is_active?: boolean
          metric?: string
          reward_image_url?: string | null
          reward_label?: string | null
          starts_at?: string
          target_value?: number
          title?: string
        }
        Relationships: []
      }
      coming_soon_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      coupon_holds: {
        Row: {
          coupon_code: string
          created_at: string
          held_until: string
          id: string
          user_id: string | null
        }
        Insert: {
          coupon_code: string
          created_at?: string
          held_until: string
          id?: string
          user_id?: string | null
        }
        Update: {
          coupon_code?: string
          created_at?: string
          held_until?: string
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      coupons: {
        Row: {
          active: boolean
          applies_to_annual: boolean
          applies_to_merch: boolean
          applies_to_monthly: boolean
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          duration_months: number | null
          expires_at: string | null
          id: string
          max_uses: number | null
          uses_count: number
        }
        Insert: {
          active?: boolean
          applies_to_annual?: boolean
          applies_to_merch?: boolean
          applies_to_monthly?: boolean
          code: string
          created_at?: string
          discount_type: string
          discount_value: number
          duration_months?: number | null
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          uses_count?: number
        }
        Update: {
          active?: boolean
          applies_to_annual?: boolean
          applies_to_merch?: boolean
          applies_to_monthly?: boolean
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          duration_months?: number | null
          expires_at?: string | null
          id?: string
          max_uses?: number | null
          uses_count?: number
        }
        Relationships: []
      }
      credits_reset_log: {
        Row: {
          created_at: string
          freed_credits: number
          id: string
          reset_by: string | null
          subscriber_id: string
        }
        Insert: {
          created_at?: string
          freed_credits: number
          id?: string
          reset_by?: string | null
          subscriber_id: string
        }
        Update: {
          created_at?: string
          freed_credits?: number
          id?: string
          reset_by?: string | null
          subscriber_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credits_reset_log_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "credits_reset_log_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credits_reset_log_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credits_reset_log_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "user_profile_view"
            referencedColumns: ["id"]
          },
        ]
      }
      cron_secrets: {
        Row: {
          created_at: string
          name: string
          secret: string
        }
        Insert: {
          created_at?: string
          name: string
          secret: string
        }
        Update: {
          created_at?: string
          name?: string
          secret?: string
        }
        Relationships: []
      }
      faq_items: {
        Row: {
          answer: string
          id: string
          question: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          answer: string
          id?: string
          question: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          id?: string
          question?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      feed_item_anon_likes: {
        Row: {
          created_at: string
          feed_item_id: string
          session_id: string
        }
        Insert: {
          created_at?: string
          feed_item_id: string
          session_id: string
        }
        Update: {
          created_at?: string
          feed_item_id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_item_anon_likes_feed_item_id_fkey"
            columns: ["feed_item_id"]
            isOneToOne: false
            referencedRelation: "community_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_item_anon_likes_feed_item_id_fkey"
            columns: ["feed_item_id"]
            isOneToOne: false
            referencedRelation: "feed_items"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_items: {
        Row: {
          achievement_id: string | null
          body: string | null
          created_at: string
          drop_num: number | null
          id: string
          image_url: string | null
          is_hidden: boolean
          like_count: number
          parent_id: string | null
          status: string
          subscriber_id: string
          type: Database["public"]["Enums"]["feed_event_type"]
        }
        Insert: {
          achievement_id?: string | null
          body?: string | null
          created_at?: string
          drop_num?: number | null
          id?: string
          image_url?: string | null
          is_hidden?: boolean
          like_count?: number
          parent_id?: string | null
          status?: string
          subscriber_id: string
          type: Database["public"]["Enums"]["feed_event_type"]
        }
        Update: {
          achievement_id?: string | null
          body?: string | null
          created_at?: string
          drop_num?: number | null
          id?: string
          image_url?: string | null
          is_hidden?: boolean
          like_count?: number
          parent_id?: string | null
          status?: string
          subscriber_id?: string
          type?: Database["public"]["Enums"]["feed_event_type"]
        }
        Relationships: [
          {
            foreignKeyName: "feed_items_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_drop_num_fkey"
            columns: ["drop_num"]
            isOneToOne: false
            referencedRelation: "product_availability"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "feed_items_drop_num_fkey"
            columns: ["drop_num"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "community_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "feed_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "feed_items_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "user_profile_view"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_likes: {
        Row: {
          created_at: string
          feed_item_id: string
          subscriber_id: string
        }
        Insert: {
          created_at?: string
          feed_item_id: string
          subscriber_id: string
        }
        Update: {
          created_at?: string
          feed_item_id?: string
          subscriber_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_likes_feed_item_id_fkey"
            columns: ["feed_item_id"]
            isOneToOne: false
            referencedRelation: "community_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_likes_feed_item_id_fkey"
            columns: ["feed_item_id"]
            isOneToOne: false
            referencedRelation: "feed_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_likes_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "feed_likes_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_likes_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_likes_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "user_profile_view"
            referencedColumns: ["id"]
          },
        ]
      }
      gift_card_transactions: {
        Row: {
          amount_cents: number
          created_at: string
          gift_card_id: string
          id: string
          kind: string
          ref: string
          user_id: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          gift_card_id: string
          id?: string
          kind: string
          ref: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          gift_card_id?: string
          id?: string
          kind?: string
          ref?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "gift_card_transactions_gift_card_id_fkey"
            columns: ["gift_card_id"]
            isOneToOne: false
            referencedRelation: "gift_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      gift_cards: {
        Row: {
          amount_cents: number
          balance_cents: number
          buyer_email: string
          code: string
          created_at: string
          expires_at: string
          id: string
          message: string | null
          recipient_email: string
          redeemed_at: string | null
          redeemed_by_user_id: string | null
          reserved_by: string | null
          reserved_until: string | null
          status: string
          stripe_session_id: string | null
        }
        Insert: {
          amount_cents: number
          balance_cents: number
          buyer_email: string
          code: string
          created_at?: string
          expires_at?: string
          id?: string
          message?: string | null
          recipient_email: string
          redeemed_at?: string | null
          redeemed_by_user_id?: string | null
          reserved_by?: string | null
          reserved_until?: string | null
          status?: string
          stripe_session_id?: string | null
        }
        Update: {
          amount_cents?: number
          balance_cents?: number
          buyer_email?: string
          code?: string
          created_at?: string
          expires_at?: string
          id?: string
          message?: string | null
          recipient_email?: string
          redeemed_at?: string | null
          redeemed_by_user_id?: string | null
          reserved_by?: string | null
          reserved_until?: string | null
          status?: string
          stripe_session_id?: string | null
        }
        Relationships: []
      }
      home_content: {
        Row: {
          faq_cta_body: string
          faq_cta_eyebrow: string
          faq_cta_heading: string
          faq_cta_highlight: string
          faq_cta_href: string
          faq_cta_label: string
          faq_cta_line: string
          hero_cta_primary_label: string
          hero_cta_secondary_label: string
          hero_headline: string
          hero_headline_highlight: string
          hero_headline_line1: string
          hero_headline_line3: string
          hero_poster_url: string | null
          hero_subtext: string
          hero_video_url: string | null
          how_it_works_heading: string
          how_it_works_heading_highlight: string
          how_it_works_heading_line1: string
          how_it_works_heading_line2: string
          how_it_works_subtitle: string
          id: number
          promo_video_url: string | null
          testimonials_heading: string
          testimonials_heading_highlight: string
          testimonials_heading_line2: string
          updated_at: string
        }
        Insert: {
          faq_cta_body?: string
          faq_cta_eyebrow?: string
          faq_cta_heading?: string
          faq_cta_highlight?: string
          faq_cta_href?: string
          faq_cta_label?: string
          faq_cta_line?: string
          hero_cta_primary_label?: string
          hero_cta_secondary_label?: string
          hero_headline?: string
          hero_headline_highlight?: string
          hero_headline_line1?: string
          hero_headline_line3?: string
          hero_poster_url?: string | null
          hero_subtext?: string
          hero_video_url?: string | null
          how_it_works_heading?: string
          how_it_works_heading_highlight?: string
          how_it_works_heading_line1?: string
          how_it_works_heading_line2?: string
          how_it_works_subtitle?: string
          id?: number
          promo_video_url?: string | null
          testimonials_heading?: string
          testimonials_heading_highlight?: string
          testimonials_heading_line2?: string
          updated_at?: string
        }
        Update: {
          faq_cta_body?: string
          faq_cta_eyebrow?: string
          faq_cta_heading?: string
          faq_cta_highlight?: string
          faq_cta_href?: string
          faq_cta_label?: string
          faq_cta_line?: string
          hero_cta_primary_label?: string
          hero_cta_secondary_label?: string
          hero_headline?: string
          hero_headline_highlight?: string
          hero_headline_line1?: string
          hero_headline_line3?: string
          hero_poster_url?: string | null
          hero_subtext?: string
          hero_video_url?: string | null
          how_it_works_heading?: string
          how_it_works_heading_highlight?: string
          how_it_works_heading_line1?: string
          how_it_works_heading_line2?: string
          how_it_works_subtitle?: string
          id?: number
          promo_video_url?: string | null
          testimonials_heading?: string
          testimonials_heading_highlight?: string
          testimonials_heading_line2?: string
          updated_at?: string
        }
        Relationships: []
      }
      home_how_it_works_steps: {
        Row: {
          body: string
          brick_key: string
          id: string
          sort_order: number
          step_number: string
          title: string
          updated_at: string
        }
        Insert: {
          body: string
          brick_key: string
          id?: string
          sort_order?: number
          step_number: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          brick_key?: string
          id?: string
          sort_order?: number
          step_number?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      home_marquee_items: {
        Row: {
          avatar_url: string | null
          id: string
          sort_order: number
          text: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          id?: string
          sort_order?: number
          text: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          id?: string
          sort_order?: number
          text?: string
          updated_at?: string
        }
        Relationships: []
      }
      home_testimonials: {
        Row: {
          avatar_color: string
          bg: string
          id: string
          initials: string
          meta: string
          name: string
          quote: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          avatar_color: string
          bg: string
          id?: string
          initials: string
          meta: string
          name: string
          quote: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          avatar_color?: string
          bg?: string
          id?: string
          initials?: string
          meta?: string
          name?: string
          quote?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      legal_pages: {
        Row: {
          intro: string
          revision_date: string
          sections: Json
          slug: string
          updated_at: string
        }
        Insert: {
          intro: string
          revision_date: string
          sections?: Json
          slug: string
          updated_at?: string
        }
        Update: {
          intro?: string
          revision_date?: string
          sections?: Json
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      merch_items: {
        Row: {
          bg: string
          created_at: string
          description: string
          id: string
          image_url: string | null
          image_urls: string[]
          legacy_slugs: string[]
          name: string
          price: number
          sizes: string[]
          slug: string
          sort_order: number
          status: string
          stock: Json
          type: string
          updated_at: string
        }
        Insert: {
          bg?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          image_urls?: string[]
          legacy_slugs?: string[]
          name: string
          price: number
          sizes?: string[]
          slug: string
          sort_order?: number
          status?: string
          stock?: Json
          type: string
          updated_at?: string
        }
        Update: {
          bg?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          image_urls?: string[]
          legacy_slugs?: string[]
          name?: string
          price?: number
          sizes?: string[]
          slug?: string
          sort_order?: number
          status?: string
          stock?: Json
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      merch_order_items: {
        Row: {
          created_at: string
          id: string
          item_name: string
          merch_item_id: string | null
          order_id: string
          quantity: number
          size: string
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          item_name: string
          merch_item_id?: string | null
          order_id: string
          quantity: number
          size: string
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          item_name?: string
          merch_item_id?: string | null
          order_id?: string
          quantity?: number
          size?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "merch_order_items_merch_item_id_fkey"
            columns: ["merch_item_id"]
            isOneToOne: false
            referencedRelation: "merch_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "merch_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "merch_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      merch_orders: {
        Row: {
          amount: number
          buyer_email: string | null
          buyer_name: string | null
          buyer_phone: string | null
          created_at: string
          delivery_method: string
          id: string
          item_name: string
          lp_terminal_id: string | null
          lp_terminal_name: string | null
          merch_item_id: string | null
          order_number: number
          shipped_at: string | null
          shipping_address: Json | null
          size: string
          status: string
          stock_short: boolean
          stripe_payment_intent_id: string | null
          stripe_session_id: string
          tracking_number: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount: number
          buyer_email?: string | null
          buyer_name?: string | null
          buyer_phone?: string | null
          created_at?: string
          delivery_method?: string
          id?: string
          item_name: string
          lp_terminal_id?: string | null
          lp_terminal_name?: string | null
          merch_item_id?: string | null
          order_number?: never
          shipped_at?: string | null
          shipping_address?: Json | null
          size: string
          status?: string
          stock_short?: boolean
          stripe_payment_intent_id?: string | null
          stripe_session_id: string
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          buyer_email?: string | null
          buyer_name?: string | null
          buyer_phone?: string | null
          created_at?: string
          delivery_method?: string
          id?: string
          item_name?: string
          lp_terminal_id?: string | null
          lp_terminal_name?: string | null
          merch_item_id?: string | null
          order_number?: never
          shipped_at?: string | null
          shipping_address?: Json | null
          size?: string
          status?: string
          stock_short?: boolean
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string
          tracking_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "merch_orders_merch_item_id_fkey"
            columns: ["merch_item_id"]
            isOneToOne: false
            referencedRelation: "merch_items"
            referencedColumns: ["id"]
          },
        ]
      }
      missing_part_requests: {
        Row: {
          bag_number: string
          created_at: string
          id: string
          lego_set_code: string
          order_id: string
          part_code: string
          product_id: number
          quantity: number
          status: string
          subscriber_id: string
          updated_at: string
        }
        Insert: {
          bag_number: string
          created_at?: string
          id?: string
          lego_set_code: string
          order_id: string
          part_code: string
          product_id: number
          quantity: number
          status?: string
          subscriber_id: string
          updated_at?: string
        }
        Update: {
          bag_number?: string
          created_at?: string
          id?: string
          lego_set_code?: string
          order_id?: string
          part_code?: string
          product_id?: number
          quantity?: number
          status?: string
          subscriber_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "missing_part_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missing_part_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_availability"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "missing_part_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missing_part_requests_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "missing_part_requests_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missing_part_requests_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "missing_part_requests_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "user_profile_view"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          amount: number
          cart_id: string | null
          created_at: string
          delivery_city: string | null
          delivery_flat: string | null
          delivery_house_no: string | null
          delivery_name: string | null
          delivery_phone: string | null
          delivery_postal_code: string | null
          delivery_street: string | null
          due_date: string
          home_delivery: boolean
          id: string
          is_mystery: boolean
          lp_barcode: string | null
          lp_label_created_at: string | null
          lp_parcel_id: string | null
          lp_parcel_size: string | null
          lp_return_barcode: string | null
          lp_return_label_created_at: string | null
          lp_return_parcel_id: string | null
          lp_return_terminal_id: string | null
          lp_return_tracking_state: string | null
          lp_terminal_id: string | null
          lp_terminal_name: string | null
          lp_tracking_state: string | null
          product_id: number | null
          return_note: string | null
          return_requested_at: string | null
          returned_at: string | null
          start_date: string
          status: Database["public"]["Enums"]["order_status"]
          stripe_session_id: string | null
          subscriber_id: string
          updated_at: string
        }
        Insert: {
          amount: number
          cart_id?: string | null
          created_at?: string
          delivery_city?: string | null
          delivery_flat?: string | null
          delivery_house_no?: string | null
          delivery_name?: string | null
          delivery_phone?: string | null
          delivery_postal_code?: string | null
          delivery_street?: string | null
          due_date: string
          home_delivery?: boolean
          id?: string
          is_mystery?: boolean
          lp_barcode?: string | null
          lp_label_created_at?: string | null
          lp_parcel_id?: string | null
          lp_parcel_size?: string | null
          lp_return_barcode?: string | null
          lp_return_label_created_at?: string | null
          lp_return_parcel_id?: string | null
          lp_return_terminal_id?: string | null
          lp_return_tracking_state?: string | null
          lp_terminal_id?: string | null
          lp_terminal_name?: string | null
          lp_tracking_state?: string | null
          product_id?: number | null
          return_note?: string | null
          return_requested_at?: string | null
          returned_at?: string | null
          start_date: string
          status?: Database["public"]["Enums"]["order_status"]
          stripe_session_id?: string | null
          subscriber_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          cart_id?: string | null
          created_at?: string
          delivery_city?: string | null
          delivery_flat?: string | null
          delivery_house_no?: string | null
          delivery_name?: string | null
          delivery_phone?: string | null
          delivery_postal_code?: string | null
          delivery_street?: string | null
          due_date?: string
          home_delivery?: boolean
          id?: string
          is_mystery?: boolean
          lp_barcode?: string | null
          lp_label_created_at?: string | null
          lp_parcel_id?: string | null
          lp_parcel_size?: string | null
          lp_return_barcode?: string | null
          lp_return_label_created_at?: string | null
          lp_return_parcel_id?: string | null
          lp_return_terminal_id?: string | null
          lp_return_tracking_state?: string | null
          lp_terminal_id?: string | null
          lp_terminal_name?: string | null
          lp_tracking_state?: string | null
          product_id?: number | null
          return_note?: string | null
          return_requested_at?: string | null
          returned_at?: string | null
          start_date?: string
          status?: Database["public"]["Enums"]["order_status"]
          stripe_session_id?: string | null
          subscriber_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_availability"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "orders_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "user_profile_view"
            referencedColumns: ["id"]
          },
        ]
      }
      page_headers: {
        Row: {
          image_url: string | null
          slug: string
          updated_at: string
        }
        Insert: {
          image_url?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          image_url?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      plans: {
        Row: {
          accent_color: string
          active: boolean
          annual_price: number | null
          bg_color: string
          brick_image: string | null
          comparison_data: Json
          created_at: string
          credits: number
          cta_bg: string
          cta_label: string | null
          cta_text: string
          featured: boolean
          id: Database["public"]["Enums"]["plan_tier"]
          level: number
          name: string | null
          perks: Json
          price: number
          sort_order: number
          tagline: string | null
          text_color: string
        }
        Insert: {
          accent_color?: string
          active?: boolean
          annual_price?: number | null
          bg_color: string
          brick_image?: string | null
          comparison_data?: Json
          created_at?: string
          credits?: number
          cta_bg?: string
          cta_label?: string | null
          cta_text?: string
          featured?: boolean
          id: Database["public"]["Enums"]["plan_tier"]
          level: number
          name?: string | null
          perks?: Json
          price: number
          sort_order?: number
          tagline?: string | null
          text_color: string
        }
        Update: {
          accent_color?: string
          active?: boolean
          annual_price?: number | null
          bg_color?: string
          brick_image?: string | null
          comparison_data?: Json
          created_at?: string
          credits?: number
          cta_bg?: string
          cta_label?: string | null
          cta_text?: string
          featured?: boolean
          id?: Database["public"]["Enums"]["plan_tier"]
          level?: number
          name?: string | null
          perks?: Json
          price?: number
          sort_order?: number
          tagline?: string | null
          text_color?: string
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          active: boolean
          created_at: string
          name: string
          sort_order: number
        }
        Insert: {
          active?: boolean
          created_at?: string
          name: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      product_reviews: {
        Row: {
          approved: boolean
          body: string | null
          created_at: string
          id: string
          product_id: number
          rating: number
          subscriber_id: string
          updated_at: string
        }
        Insert: {
          approved?: boolean
          body?: string | null
          created_at?: string
          id?: string
          product_id: number
          rating: number
          subscriber_id: string
          updated_at?: string
        }
        Update: {
          approved?: boolean
          body?: string | null
          created_at?: string
          id?: string
          product_id?: number
          rating?: number
          subscriber_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "product_availability"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reviews_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "product_reviews_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reviews_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reviews_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "user_profile_view"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          allowed_tiers: Database["public"]["Enums"]["plan_tier"][]
          bags: Json
          bg: string
          brick_colors: string[]
          brick_heights: number[]
          bricks: number
          build_time: string | null
          category: string
          compatibility: Json
          created_at: string
          description: string | null
          early_access_hours: number
          early_access_tiers: string[]
          faq: Json
          featured: boolean
          gallery: string[]
          id: number
          image_url: string | null
          is_new: boolean
          isDangerous: boolean
          min_age: number | null
          minifig: Json | null
          minifigs: string
          price: number | null
          rating: string | null
          release_date: string | null
          shipping_size: string
          slug: string
          status: Database["public"]["Enums"]["product_status"]
          stock: number
          story: Json | null
          subtitle: string
          tier: Database["public"]["Enums"]["plan_tier"]
          title: string
          updated_at: string
          value: number | null
          year: number
        }
        Insert: {
          allowed_tiers?: Database["public"]["Enums"]["plan_tier"][]
          bags?: Json
          bg?: string
          brick_colors?: string[]
          brick_heights?: number[]
          bricks: number
          build_time?: string | null
          category: string
          compatibility?: Json
          created_at?: string
          description?: string | null
          early_access_hours?: number
          early_access_tiers?: string[]
          faq?: Json
          featured?: boolean
          gallery?: string[]
          id: number
          image_url?: string | null
          is_new?: boolean
          isDangerous?: boolean
          min_age?: number | null
          minifig?: Json | null
          minifigs?: string
          price?: number | null
          rating?: string | null
          release_date?: string | null
          shipping_size?: string
          slug: string
          status?: Database["public"]["Enums"]["product_status"]
          stock?: number
          story?: Json | null
          subtitle?: string
          tier: Database["public"]["Enums"]["plan_tier"]
          title: string
          updated_at?: string
          value?: number | null
          year: number
        }
        Update: {
          allowed_tiers?: Database["public"]["Enums"]["plan_tier"][]
          bags?: Json
          bg?: string
          brick_colors?: string[]
          brick_heights?: number[]
          bricks?: number
          build_time?: string | null
          category?: string
          compatibility?: Json
          created_at?: string
          description?: string | null
          early_access_hours?: number
          early_access_tiers?: string[]
          faq?: Json
          featured?: boolean
          gallery?: string[]
          id?: number
          image_url?: string | null
          is_new?: boolean
          isDangerous?: boolean
          min_age?: number | null
          minifig?: Json | null
          minifigs?: string
          price?: number | null
          rating?: string | null
          release_date?: string | null
          shipping_size?: string
          slug?: string
          status?: Database["public"]["Enums"]["product_status"]
          stock?: number
          story?: Json | null
          subtitle?: string
          tier?: Database["public"]["Enums"]["plan_tier"]
          title?: string
          updated_at?: string
          value?: number | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_category_fkey"
            columns: ["category"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["name"]
          },
        ]
      }
      rejected_checkout_sessions: {
        Row: {
          created_at: string
          reason: string
          session_id: string
        }
        Insert: {
          created_at?: string
          reason: string
          session_id: string
        }
        Update: {
          created_at?: string
          reason?: string
          session_id?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          created_at: string
          feed_item_id: string
          id: string
          reason: string | null
          reporter_id: string
          resolved_at: string | null
          status: string
        }
        Insert: {
          created_at?: string
          feed_item_id: string
          id?: string
          reason?: string | null
          reporter_id: string
          resolved_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          feed_item_id?: string
          id?: string
          reason?: string | null
          reporter_id?: string
          resolved_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_feed_item_id_fkey"
            columns: ["feed_item_id"]
            isOneToOne: false
            referencedRelation: "community_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_feed_item_id_fkey"
            columns: ["feed_item_id"]
            isOneToOne: false
            referencedRelation: "feed_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "user_profile_view"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      subscriber_penalties: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          reason: string | null
          resolved_at: string | null
          status: string
          subscriber_email: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          reason?: string | null
          resolved_at?: string | null
          status?: string
          subscriber_email: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          reason?: string | null
          resolved_at?: string | null
          status?: string
          subscriber_email?: string
        }
        Relationships: []
      }
      subscribers: {
        Row: {
          avatar_bg: string
          avatar_id: number
          avatar_url: string | null
          cancel_at: string | null
          cancel_requested: boolean
          city: string | null
          country: string
          credits_reset_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          email: string
          flat: string | null
          home_delivery: boolean
          house_no: string | null
          id: string
          joined_at: string
          last_name: string | null
          lp_terminal_id: string | null
          lp_terminal_name: string | null
          name: string
          paused_until: string | null
          penalty_amount: number | null
          penalty_reason: string | null
          pending_home_delivery: boolean | null
          pending_plan: Database["public"]["Enums"]["plan_tier"] | null
          pending_schedule_id: string | null
          phone: string | null
          plan: Database["public"]["Enums"]["plan_tier"]
          postal_code: string | null
          status: Database["public"]["Enums"]["subscriber_status"]
          street: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        Insert: {
          avatar_bg?: string
          avatar_id?: number
          avatar_url?: string | null
          cancel_at?: string | null
          cancel_requested?: boolean
          city?: string | null
          country?: string
          credits_reset_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          email: string
          flat?: string | null
          home_delivery?: boolean
          house_no?: string | null
          id: string
          joined_at?: string
          last_name?: string | null
          lp_terminal_id?: string | null
          lp_terminal_name?: string | null
          name: string
          paused_until?: string | null
          penalty_amount?: number | null
          penalty_reason?: string | null
          pending_home_delivery?: boolean | null
          pending_plan?: Database["public"]["Enums"]["plan_tier"] | null
          pending_schedule_id?: string | null
          phone?: string | null
          plan?: Database["public"]["Enums"]["plan_tier"]
          postal_code?: string | null
          status?: Database["public"]["Enums"]["subscriber_status"]
          street?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          avatar_bg?: string
          avatar_id?: number
          avatar_url?: string | null
          cancel_at?: string | null
          cancel_requested?: boolean
          city?: string | null
          country?: string
          credits_reset_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          email?: string
          flat?: string | null
          home_delivery?: boolean
          house_no?: string | null
          id?: string
          joined_at?: string
          last_name?: string | null
          lp_terminal_id?: string | null
          lp_terminal_name?: string | null
          name?: string
          paused_until?: string | null
          penalty_amount?: number | null
          penalty_reason?: string | null
          pending_home_delivery?: boolean | null
          pending_plan?: Database["public"]["Enums"]["plan_tier"] | null
          pending_schedule_id?: string | null
          phone?: string | null
          plan?: Database["public"]["Enums"]["plan_tier"]
          postal_code?: string | null
          status?: Database["public"]["Enums"]["subscriber_status"]
          street?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      subscription_invoices: {
        Row: {
          amount_paid_cents: number
          billing_interval: string | null
          coupon_name: string | null
          created_at: string
          credit_cents: number
          discount_cents: number
          paid_at: string
          period_end: string | null
          period_start: string | null
          plan: Database["public"]["Enums"]["plan_tier"] | null
          stripe_invoice_id: string
          stripe_subscription_id: string | null
          subscriber_id: string
          subtotal_cents: number
        }
        Insert: {
          amount_paid_cents: number
          billing_interval?: string | null
          coupon_name?: string | null
          created_at?: string
          credit_cents?: number
          discount_cents?: number
          paid_at: string
          period_end?: string | null
          period_start?: string | null
          plan?: Database["public"]["Enums"]["plan_tier"] | null
          stripe_invoice_id: string
          stripe_subscription_id?: string | null
          subscriber_id: string
          subtotal_cents: number
        }
        Update: {
          amount_paid_cents?: number
          billing_interval?: string | null
          coupon_name?: string | null
          created_at?: string
          credit_cents?: number
          discount_cents?: number
          paid_at?: string
          period_end?: string | null
          period_start?: string | null
          plan?: Database["public"]["Enums"]["plan_tier"] | null
          stripe_invoice_id?: string
          stripe_subscription_id?: string | null
          subscriber_id?: string
          subtotal_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "subscription_invoices_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "subscription_invoices_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_invoices_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
        ]
      }
      user_achievements: {
        Row: {
          achievement_id: string
          subscriber_id: string
          unlocked_at: string
        }
        Insert: {
          achievement_id: string
          subscriber_id: string
          unlocked_at?: string
        }
        Update: {
          achievement_id?: string
          subscriber_id?: string
          unlocked_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "user_achievements_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "user_profile_view"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      customers_overview: {
        Row: {
          email: string | null
          gift_cards: number | null
          is_subscriber: boolean | null
          last_activity: string | null
          merch_orders: number | null
          name: string | null
          plan: Database["public"]["Enums"]["plan_tier"] | null
          rentals: number | null
          status: Database["public"]["Enums"]["subscriber_status"] | null
          subscriber_id: string | null
          total_spent_cents: number | null
        }
        Relationships: []
      }
      community_feed: {
        Row: {
          achievement_id: string | null
          avatar_bg: string | null
          avatar_id: number | null
          avatar_url: string | null
          body: string | null
          created_at: string | null
          drop_num: number | null
          id: string | null
          image_url: string | null
          is_hidden: boolean | null
          like_count: number | null
          likedByCurrentUser: boolean | null
          parent_id: string | null
          plan: Database["public"]["Enums"]["plan_tier"] | null
          status: string | null
          subscriber_id: string | null
          type: Database["public"]["Enums"]["feed_event_type"] | null
          user_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feed_items_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_drop_num_fkey"
            columns: ["drop_num"]
            isOneToOne: false
            referencedRelation: "product_availability"
            referencedColumns: ["product_id"]
          },
          {
            foreignKeyName: "feed_items_drop_num_fkey"
            columns: ["drop_num"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "community_feed"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "feed_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["subscriber_id"]
          },
          {
            foreignKeyName: "feed_items_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feed_items_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "user_profile_view"
            referencedColumns: ["id"]
          },
        ]
      }
      leaderboard: {
        Row: {
          achievement_count: number | null
          avatar_bg: string | null
          avatar_id: number | null
          avatar_url: string | null
          drops_received: number | null
          name: string | null
          rank: number | null
          subscriber_id: string | null
          tier: Database["public"]["Enums"]["plan_tier"] | null
          total_points: number | null
        }
        Relationships: []
      }
      product_availability: {
        Row: {
          available: number | null
          product_id: number | null
          rented: number | null
          stock: number | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          avatar_bg: string | null
          avatar_id: number | null
          avatar_url: string | null
          id: string | null
          name: string | null
        }
        Insert: {
          avatar_bg?: string | null
          avatar_id?: number | null
          avatar_url?: string | null
          id?: string | null
          name?: string | null
        }
        Update: {
          avatar_bg?: string | null
          avatar_id?: number | null
          avatar_url?: string | null
          id?: string | null
          name?: string | null
        }
        Relationships: []
      }
      public_stats: {
        Row: {
          active_sets: number | null
          active_subscribers: number | null
          average_rating: number | null
          review_count: number | null
          sets_sent: number | null
        }
        Relationships: []
      }
      user_profile_view: {
        Row: {
          achievement_count: number | null
          avatar_bg: string | null
          avatar_id: number | null
          avatar_url: string | null
          drops_received: number | null
          id: string | null
          joined_at: string | null
          name: string | null
          plan: Database["public"]["Enums"]["plan_tier"] | null
          status: Database["public"]["Enums"]["subscriber_status"] | null
          total_points: number | null
        }
        Insert: {
          achievement_count?: never
          avatar_bg?: string | null
          avatar_id?: number | null
          avatar_url?: string | null
          drops_received?: never
          id?: string | null
          joined_at?: string | null
          name?: string | null
          plan?: Database["public"]["Enums"]["plan_tier"] | null
          status?: Database["public"]["Enums"]["subscriber_status"] | null
          total_points?: never
        }
        Update: {
          achievement_count?: never
          avatar_bg?: string | null
          avatar_id?: number | null
          avatar_url?: string | null
          drops_received?: never
          id?: string | null
          joined_at?: string | null
          name?: string | null
          plan?: Database["public"]["Enums"]["plan_tier"] | null
          status?: Database["public"]["Enums"]["subscriber_status"] | null
          total_points?: never
        }
        Relationships: []
      }
    }
    Functions: {
      account_exists: { Args: { p_email: string }; Returns: boolean }
      apply_member_rental_rules: {
        Args: {
          p_is_courier_paid: boolean
          p_order: Database["public"]["Tables"]["orders"]["Row"]
        }
        Returns: {
          amount: number
          cart_id: string | null
          created_at: string
          delivery_city: string | null
          delivery_flat: string | null
          delivery_house_no: string | null
          delivery_name: string | null
          delivery_phone: string | null
          delivery_postal_code: string | null
          delivery_street: string | null
          due_date: string
          home_delivery: boolean
          id: string
          is_mystery: boolean
          lp_barcode: string | null
          lp_label_created_at: string | null
          lp_parcel_id: string | null
          lp_parcel_size: string | null
          lp_return_barcode: string | null
          lp_return_label_created_at: string | null
          lp_return_parcel_id: string | null
          lp_return_terminal_id: string | null
          lp_return_tracking_state: string | null
          lp_terminal_id: string | null
          lp_terminal_name: string | null
          lp_tracking_state: string | null
          product_id: number | null
          return_note: string | null
          return_requested_at: string | null
          returned_at: string | null
          start_date: string
          status: Database["public"]["Enums"]["order_status"]
          stripe_session_id: string | null
          subscriber_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      auth_email_confirmed: { Args: never; Returns: boolean }
      begin_subscription_pause: {
        Args: { p_subscriber: string; p_until: string }
        Returns: boolean
      }
      billing_window: {
        Args: { p_subscriber_id: string }
        Returns: {
          window_end: string
          window_start: string
        }[]
      }
      check_mystery_box_request: {
        Args: { p_subscriber_id: string }
        Returns: {
          avatar_bg: string
          avatar_id: number
          avatar_url: string | null
          cancel_at: string | null
          cancel_requested: boolean
          city: string | null
          country: string
          credits_reset_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          email: string
          flat: string | null
          home_delivery: boolean
          house_no: string | null
          id: string
          joined_at: string
          last_name: string | null
          lp_terminal_id: string | null
          lp_terminal_name: string | null
          name: string
          paused_until: string | null
          penalty_amount: number | null
          penalty_reason: string | null
          pending_home_delivery: boolean | null
          pending_plan: Database["public"]["Enums"]["plan_tier"] | null
          pending_schedule_id: string | null
          phone: string | null
          plan: Database["public"]["Enums"]["plan_tier"]
          postal_code: string | null
          status: Database["public"]["Enums"]["subscriber_status"]
          street: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "subscribers"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      claim_coupon_hold: {
        Args: { p_code: string; p_minutes: number; p_user_id: string }
        Returns: string
      }
      claim_rentals: {
        Args: {
          p_home_delivery?: boolean
          p_product_ids: number[]
          p_terminal_id?: string
          p_terminal_name?: string
        }
        Returns: undefined
      }
      credits_pending_reset: {
        Args: { p_subscriber_id: string }
        Returns: number
      }
      credits_window_start: {
        Args: { p_subscriber_id: string }
        Returns: string
      }
      enqueue_admin_notification: {
        Args: { p_dedupe_key: string; p_kind: string; p_payload: Json }
        Returns: undefined
      }
      evaluate_achievements: {
        Args: { p_subscriber_id: string }
        Returns: undefined
      }
      get_merch_order_by_session: {
        Args: { p_session_id: string }
        Returns: {
          amount: number
          buyer_email: string
          buyer_name: string
          created_at: string
          image_url: string
          item_name: string
          item_slug: string
          order_number: number
          shipping_address: Json
          size: string
          status: string
        }[]
      }
      get_merch_order_lines_by_session: {
        Args: { p_session_id: string }
        Returns: {
          image_url: string
          item_name: string
          item_slug: string
          quantity: number
          size: string
          unit_price: number
        }[]
      }
      get_my_gift_cards: {
        Args: never
        Returns: {
          amount_cents: number
          balance_cents: number
          code: string
          created_at: string
          expires_at: string
          id: string
          status: string
        }[]
      }
      held_brick_value: { Args: { p_subscriber: string }; Returns: number }
      is_admin_session: { Args: never; Returns: boolean }
      record_merch_cart_order: {
        Args: {
          p_amount: number
          p_buyer_email: string
          p_buyer_name: string
          p_buyer_phone: string
          p_delivery_method?: string
          p_lines: Json
          p_lp_terminal_id?: string
          p_lp_terminal_name?: string
          p_shipping_address: Json
          p_stripe_payment_intent_id: string
          p_stripe_session_id: string
          p_user_id: string
        }
        Returns: boolean
      }
      record_merch_order: {
        Args: {
          p_amount: number
          p_buyer_email: string
          p_buyer_name: string
          p_buyer_phone: string
          p_delivery_method?: string
          p_lp_terminal_id?: string
          p_lp_terminal_name?: string
          p_merch_item_id: string
          p_shipping_address: Json
          p_size: string
          p_stripe_payment_intent_id: string
          p_stripe_session_id: string
          p_user_id: string
        }
        Returns: boolean
      }
      record_paid_courier_rental: {
        Args: {
          p_amount: number
          p_dry_run?: boolean
          p_product_id: number
          p_stripe_session_id: string
          p_subscriber_id: string
        }
        Returns: string
      }
      record_paid_courier_rentals: {
        Args: {
          p_amount: number
          p_dry_run?: boolean
          p_product_ids: number[]
          p_stripe_session_id: string
          p_subscriber_id: string
        }
        Returns: number
      }
      record_paid_mystery_courier: {
        Args: {
          p_amount: number
          p_dry_run?: boolean
          p_stripe_session_id: string
          p_subscriber_id: string
        }
        Returns: string
      }
      redeem_coupon: { Args: { p_code: string }; Returns: undefined }
      refresh_my_achievements: { Args: never; Returns: undefined }
      refund_gift_card_spend: { Args: { p_ref: string }; Returns: undefined }
      request_mystery_box: {
        Args: { p_terminal_id?: string; p_terminal_name?: string }
        Returns: string
      }
      reset_member_credits: {
        Args: { p_subscriber_id: string }
        Returns: number
      }
      slugify: { Args: { value: string }; Returns: string }
      spend_gift_card: {
        Args: {
          p_amount: number
          p_code: string
          p_kind: string
          p_ref: string
          p_settles_hold?: boolean
          p_user_id: string
        }
        Returns: number
      }
      toggle_like: {
        Args: { p_feed_item_id: string; p_subscriber_id: string }
        Returns: undefined
      }
      toggle_like_anon: {
        Args: { p_feed_item_id: string; p_session_id: string }
        Returns: undefined
      }
      used_credits: { Args: { p_subscriber_id: string }; Returns: number }
    }
    Enums: {
      achievement_category: "activity" | "social" | "collector" | "loyalty"
      feed_event_type:
        | "checkin"
        | "build_photo"
        | "comment"
        | "like"
        | "achievement"
        | "first_drop"
        | "streak"
      order_status:
        | "processing"
        | "active"
        | "overdue"
        | "returned"
        | "return_requested"
        | "return_declined"
        | "requested"
      plan_tier:
        | "nano"
        | "mini"
        | "standard"
        | "pro"
        | "mega"
        | "mystery_s"
        | "mystery_m"
      product_status: "available" | "limited" | "sold_out"
      subscriber_status: "active" | "paused" | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      achievement_category: ["activity", "social", "collector", "loyalty"],
      feed_event_type: [
        "checkin",
        "build_photo",
        "comment",
        "like",
        "achievement",
        "first_drop",
        "streak",
      ],
      order_status: [
        "processing",
        "active",
        "overdue",
        "returned",
        "return_requested",
        "return_declined",
        "requested",
      ],
      plan_tier: [
        "nano",
        "mini",
        "standard",
        "pro",
        "mega",
        "mystery_s",
        "mystery_m",
      ],
      product_status: ["available", "limited", "sold_out"],
      subscriber_status: ["active", "paused", "cancelled"],
    },
  },
} as const
