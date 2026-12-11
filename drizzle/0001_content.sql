CREATE TABLE "episodes" (
	"id" text PRIMARY KEY NOT NULL,
	"roadmap_id" text NOT NULL,
	"node_id" text NOT NULL,
	"slug" text NOT NULL,
	"part" integer DEFAULT 1 NOT NULL,
	"format" text DEFAULT 'long' NOT NULL,
	"stage" text DEFAULT 'planned' NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ar" text DEFAULT '' NOT NULL,
	"summary_en" text DEFAULT '' NOT NULL,
	"summary_ar" text DEFAULT '' NOT NULL,
	"youtube_id" text,
	"published_at" date,
	"duration_sec" integer,
	"position" integer DEFAULT 0 NOT NULL,
	"source_key" text,
	CONSTRAINT "episodes_source_key_unique" UNIQUE("source_key")
);
--> statement-breakpoint
CREATE TABLE "roadmap_nodes" (
	"id" text PRIMARY KEY NOT NULL,
	"roadmap_id" text NOT NULL,
	"slug" text NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ar" text DEFAULT '' NOT NULL,
	"summary_en" text DEFAULT '' NOT NULL,
	"summary_ar" text DEFAULT '' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"source_key" text,
	CONSTRAINT "roadmap_nodes_source_key_unique" UNIQUE("source_key")
);
--> statement-breakpoint
CREATE TABLE "roadmaps" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"kind" text DEFAULT 'series' NOT NULL,
	"color" text DEFAULT 'teal' NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"title_ar" text DEFAULT '' NOT NULL,
	"summary_en" text DEFAULT '' NOT NULL,
	"summary_ar" text DEFAULT '' NOT NULL,
	"playlist_url" text,
	"visible" boolean DEFAULT false NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"source_key" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roadmaps_slug_unique" UNIQUE("slug"),
	CONSTRAINT "roadmaps_source_key_unique" UNIQUE("source_key")
);
--> statement-breakpoint
ALTER TABLE "episodes" ADD CONSTRAINT "episodes_roadmap_id_roadmaps_id_fk" FOREIGN KEY ("roadmap_id") REFERENCES "public"."roadmaps"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "episodes" ADD CONSTRAINT "episodes_node_id_roadmap_nodes_id_fk" FOREIGN KEY ("node_id") REFERENCES "public"."roadmap_nodes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "roadmap_nodes" ADD CONSTRAINT "roadmap_nodes_roadmap_id_roadmaps_id_fk" FOREIGN KEY ("roadmap_id") REFERENCES "public"."roadmaps"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "episodes_slug_idx" ON "episodes" USING btree ("roadmap_id","slug");--> statement-breakpoint
CREATE INDEX "episodes_node_idx" ON "episodes" USING btree ("node_id");--> statement-breakpoint
CREATE UNIQUE INDEX "roadmap_nodes_slug_idx" ON "roadmap_nodes" USING btree ("roadmap_id","slug");