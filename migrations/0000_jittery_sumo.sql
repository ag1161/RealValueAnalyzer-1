CREATE TABLE "expenses" (
	"id" serial PRIMARY KEY NOT NULL,
	"property_id" integer NOT NULL,
	"category" text NOT NULL,
	"monthly_amount" numeric(10, 2) NOT NULL,
	"type" text NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "financing" (
	"id" serial PRIMARY KEY NOT NULL,
	"property_id" integer NOT NULL,
	"financing_type" text NOT NULL,
	"loan_amount" numeric(10, 2) NOT NULL,
	"interest_rate" real NOT NULL,
	"loan_term" integer NOT NULL,
	"amortization_period" integer NOT NULL,
	"down_payment" numeric(10, 2) NOT NULL,
	"loan_to_value" real NOT NULL,
	"closing_costs" numeric(10, 2) NOT NULL,
	"monthly_payment" numeric(10, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "other_incomes" (
	"id" serial PRIMARY KEY NOT NULL,
	"property_id" integer NOT NULL,
	"source" text NOT NULL,
	"monthly_amount" numeric(10, 2) NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "properties" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" text NOT NULL,
	"address" text NOT NULL,
	"property_type" text NOT NULL,
	"purchase_price" numeric(10, 2) NOT NULL,
	"closing_costs" numeric(10, 2),
	"renovation_budget" numeric(10, 2),
	"num_units" integer NOT NULL,
	"square_footage" integer NOT NULL,
	"year_built" integer NOT NULL,
	"vacancy_rate" real,
	"income_complete" boolean DEFAULT false,
	"expenses_complete" boolean DEFAULT false,
	"financing_complete" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subscription_plans" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"monthly_price" numeric(10, 2) NOT NULL,
	"annual_price" numeric(10, 2) NOT NULL,
	"features" text[] NOT NULL,
	"property_limit" integer NOT NULL,
	"stripe_price_id" text,
	"stripe_annual_price_id" text,
	"is_active" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "unit_types" (
	"id" serial PRIMARY KEY NOT NULL,
	"property_id" integer NOT NULL,
	"unit_type" text NOT NULL,
	"num_units" integer NOT NULL,
	"size" integer NOT NULL,
	"monthly_rent" numeric(10, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"email" text NOT NULL,
	"password" text NOT NULL,
	"phone_number" text,
	"is_verified" boolean DEFAULT false,
	"verification_code" text,
	"verification_code_expiry" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"subscription_plan" text DEFAULT 'free',
	"subscription_status" text DEFAULT 'active',
	"subscription_start_date" timestamp,
	"subscription_end_date" timestamp,
	"billing_cycle" text DEFAULT 'monthly',
	"stripe_customer_id" text,
	"stripe_subscription_id" text,
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financing" ADD CONSTRAINT "financing_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "other_incomes" ADD CONSTRAINT "other_incomes_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit_types" ADD CONSTRAINT "unit_types_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;