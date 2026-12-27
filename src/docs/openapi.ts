/** OpenAPI 3 spec used by Swagger UI at `/docs`. */
export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Ashlove Care API",
    version: "0.1.0",
    description:
      "Small Express API for availability, bookings, users, and medical-advice articles. GET reads JSON files under `db/`. POST writes those files. Use **Try it out** to send requests against this running server.",
  },
  servers: [
    {
      url: "http://localhost:4500",
      description: "Local development",
    },
  ],
  tags: [
    { name: "Health", description: "Service status" },
    { name: "Availability", description: "Owner-set week of bookable slots" },
    { name: "Bookings", description: "Visitor consultation requests" },
    { name: "Articles", description: "Articles, comments, likes, and shares" },
    { name: "Users", description: "Visitor emails stored in JSON" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        operationId: "getHealth",
        responses: {
          "200": {
            description: "API is running",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/HealthResponse" },
                example: { ok: true, service: "ashlove-api" },
              },
            },
          },
        },
      },
    },
    "/api/availability": {
      get: {
        tags: ["Availability"],
        summary: "Get this week's availability",
        operationId: "getAvailability",
        responses: {
          "200": {
            description: "Current week of dates and times",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Availability" },
              },
            },
          },
        },
      },
      post: {
        tags: ["Availability"],
        summary: "Replace this week's availability",
        description:
          "Writes `db/availability.json`. Dates and times are sorted. Duplicate times on the same date are removed.",
        operationId: "setAvailability",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/SetAvailabilityBody" },
              example: {
                weekOf: "2026-12-28",
                dates: [
                  { date: "2026-12-29", times: ["09:00", "11:00", "14:00"] },
                  { date: "2026-12-30", times: ["10:00", "13:00"] },
                ],
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Availability saved",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Availability" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
        },
      },
    },
    "/api/availability/open": {
      get: {
        tags: ["Availability"],
        summary: "List open slots",
        description:
          "Returns dates and times that are still free. Cancelled bookings do not occupy a slot.",
        operationId: "getOpenSlots",
        responses: {
          "200": {
            description: "Open dates and times",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/OpenSlot" },
                },
              },
            },
          },
        },
      },
    },
    "/api/bookings": {
      get: {
        tags: ["Bookings"],
        summary: "List bookings",
        operationId: "listBookings",
        responses: {
          "200": {
            description: "All bookings",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Booking" },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Bookings"],
        summary: "Book an open slot",
        description:
          "Creates a pending booking only if the date and time are in availability and not already taken.",
        operationId: "createBooking",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateBookingBody" },
              example: {
                name: "Jane Doe",
                email: "jane@example.com",
                date: "2026-12-30",
                time: "10:00",
                service: "Wellness consultation",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Booking created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Booking" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "409": { $ref: "#/components/responses/Conflict" },
        },
      },
    },
    "/api/users": {
      get: {
        tags: ["Users"],
        summary: "List users",
        operationId: "listUsers",
        responses: {
          "200": {
            description: "All registered user emails",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/User" },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Users"],
        summary: "Register a user email",
        description: "Writes `db/users.json`. Each email can be stored once.",
        operationId: "createUser",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateUserBody" },
              example: { email: "jane@example.com" },
            },
          },
        },
        responses: {
          "201": {
            description: "User saved",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/User" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "409": { $ref: "#/components/responses/Conflict" },
        },
      },
    },
    "/api/articles": {
      get: {
        tags: ["Articles"],
        summary: "List articles",
        operationId: "listArticles",
        responses: {
          "200": {
            description: "Articles with like, share, and comment counts",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ArticleWithStats" },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Articles"],
        summary: "Publish an article",
        operationId: "createArticle",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateArticleBody" },
              example: {
                title: "Rest after a busy week",
                summary: "A gentle reminder to pause.",
                body: "Sleep, water, and a short walk can help you feel steadier. This is general wellness information, not emergency advice.",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Article published",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Article" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
        },
      },
    },
    "/api/articles/{id}": {
      get: {
        tags: ["Articles"],
        summary: "Get one article",
        operationId: "getArticle",
        parameters: [{ $ref: "#/components/parameters/ArticleId" }],
        responses: {
          "200": {
            description: "Article with stats and comments",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ArticleDetail" },
              },
            },
          },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },
    "/api/articles/{id}/comments": {
      post: {
        tags: ["Articles"],
        summary: "Comment on an article",
        operationId: "createComment",
        parameters: [{ $ref: "#/components/parameters/ArticleId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateCommentBody" },
              example: {
                name: "Jane Doe",
                email: "jane@example.com",
                body: "Helpful, thank you.",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Comment saved",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Comment" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },
    "/api/articles/{id}/likes": {
      post: {
        tags: ["Articles"],
        summary: "Like an article",
        description: "One like per email per article.",
        operationId: "likeArticle",
        parameters: [{ $ref: "#/components/parameters/ArticleId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ArticleEngagementBody" },
              example: { email: "jane@example.com" },
            },
          },
        },
        responses: {
          "201": {
            description: "Like saved",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Like" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
          "409": { $ref: "#/components/responses/Conflict" },
        },
      },
    },
    "/api/articles/{id}/shares": {
      post: {
        tags: ["Articles"],
        summary: "Share an article",
        operationId: "shareArticle",
        parameters: [{ $ref: "#/components/parameters/ArticleId" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ArticleEngagementBody" },
              example: { email: "jane@example.com" },
            },
          },
        },
        responses: {
          "201": {
            description: "Share saved",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Share" },
              },
            },
          },
          "400": { $ref: "#/components/responses/BadRequest" },
          "404": { $ref: "#/components/responses/NotFound" },
        },
      },
    },
  },
  components: {
    parameters: {
      ArticleId: {
        name: "id",
        in: "path",
        required: true,
        description: "Article id, for example `art_seed_1`",
        schema: { type: "string", example: "art_seed_1" },
      },
    },
    responses: {
      BadRequest: {
        description: "Validation failed",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { error: "email must be a valid address" },
          },
        },
      },
      NotFound: {
        description: "Resource not found",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { error: "Article not found" },
          },
        },
      },
      Conflict: {
        description: "Request conflicts with current data",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { error: "That date and time is already booked" },
          },
        },
      },
    },
    schemas: {
      ErrorResponse: {
        type: "object",
        required: ["error"],
        properties: {
          error: { type: "string" },
        },
      },
      HealthResponse: {
        type: "object",
        required: ["ok", "service"],
        properties: {
          ok: { type: "boolean", example: true },
          service: { type: "string", example: "ashlove-api" },
        },
      },
      DateString: {
        type: "string",
        pattern: "^\\d{4}-\\d{2}-\\d{2}$",
        example: "2026-12-30",
        description: "Calendar date as YYYY-MM-DD",
      },
      TimeString: {
        type: "string",
        pattern: "^\\d{2}:\\d{2}$",
        example: "10:00",
        description: "Time as HH:MM",
      },
      Email: {
        type: "string",
        format: "email",
        example: "jane@example.com",
      },
      AvailabilitySlot: {
        type: "object",
        required: ["date", "times"],
        properties: {
          date: { $ref: "#/components/schemas/DateString" },
          times: {
            type: "array",
            minItems: 1,
            items: { $ref: "#/components/schemas/TimeString" },
          },
        },
      },
      Availability: {
        type: "object",
        required: ["weekOf", "dates"],
        properties: {
          weekOf: { $ref: "#/components/schemas/DateString" },
          dates: {
            type: "array",
            items: { $ref: "#/components/schemas/AvailabilitySlot" },
          },
        },
      },
      SetAvailabilityBody: {
        type: "object",
        required: ["weekOf", "dates"],
        properties: {
          weekOf: { $ref: "#/components/schemas/DateString" },
          dates: {
            type: "array",
            minItems: 1,
            items: { $ref: "#/components/schemas/AvailabilitySlot" },
          },
        },
      },
      OpenSlot: {
        type: "object",
        required: ["date", "times"],
        properties: {
          date: { $ref: "#/components/schemas/DateString" },
          times: {
            type: "array",
            items: { $ref: "#/components/schemas/TimeString" },
          },
        },
      },
      BookingStatus: {
        type: "string",
        enum: ["pending", "confirmed", "cancelled"],
      },
      Booking: {
        type: "object",
        required: [
          "id",
          "name",
          "email",
          "date",
          "time",
          "service",
          "status",
          "createdAt",
        ],
        properties: {
          id: { type: "string", example: "bkg_seed_1" },
          name: { type: "string", example: "Jane Doe" },
          email: { $ref: "#/components/schemas/Email" },
          date: { $ref: "#/components/schemas/DateString" },
          time: { $ref: "#/components/schemas/TimeString" },
          service: { type: "string", example: "Wellness consultation" },
          status: { $ref: "#/components/schemas/BookingStatus" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      CreateBookingBody: {
        type: "object",
        required: ["name", "email", "date", "time", "service"],
        properties: {
          name: { type: "string", example: "Jane Doe" },
          email: { $ref: "#/components/schemas/Email" },
          date: { $ref: "#/components/schemas/DateString" },
          time: { $ref: "#/components/schemas/TimeString" },
          service: { type: "string", example: "Wellness consultation" },
        },
      },
      Article: {
        type: "object",
        required: ["id", "title", "summary", "body", "publishedAt"],
        properties: {
          id: { type: "string", example: "art_seed_1" },
          title: { type: "string" },
          summary: { type: "string" },
          body: { type: "string" },
          publishedAt: { type: "string", format: "date-time" },
        },
      },
      CreateArticleBody: {
        type: "object",
        required: ["title", "summary", "body"],
        properties: {
          title: { type: "string" },
          summary: { type: "string" },
          body: { type: "string" },
        },
      },
      ArticleWithStats: {
        allOf: [
          { $ref: "#/components/schemas/Article" },
          {
            type: "object",
            required: ["likeCount", "shareCount", "commentCount"],
            properties: {
              likeCount: { type: "integer", minimum: 0 },
              shareCount: { type: "integer", minimum: 0 },
              commentCount: { type: "integer", minimum: 0 },
            },
          },
        ],
      },
      Comment: {
        type: "object",
        required: ["id", "articleId", "name", "email", "body", "createdAt"],
        properties: {
          id: { type: "string", example: "cmt_seed_1" },
          articleId: { type: "string", example: "art_seed_1" },
          name: { type: "string" },
          email: { $ref: "#/components/schemas/Email" },
          body: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      CreateCommentBody: {
        type: "object",
        required: ["name", "email", "body"],
        properties: {
          name: { type: "string", example: "Jane Doe" },
          email: { $ref: "#/components/schemas/Email" },
          body: { type: "string", example: "Helpful, thank you." },
        },
      },
      ArticleDetail: {
        allOf: [
          { $ref: "#/components/schemas/ArticleWithStats" },
          {
            type: "object",
            required: ["comments"],
            properties: {
              comments: {
                type: "array",
                items: { $ref: "#/components/schemas/Comment" },
              },
            },
          },
        ],
      },
      ArticleEngagementBody: {
        type: "object",
        required: ["email"],
        properties: {
          email: { $ref: "#/components/schemas/Email" },
        },
      },
      User: {
        type: "object",
        required: ["id", "email", "createdAt"],
        properties: {
          id: { type: "string", example: "usr_seed_1" },
          email: { $ref: "#/components/schemas/Email" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      CreateUserBody: {
        type: "object",
        required: ["email"],
        properties: {
          email: { $ref: "#/components/schemas/Email" },
        },
      },
      Like: {
        type: "object",
        required: ["id", "articleId", "email", "createdAt"],
        properties: {
          id: { type: "string" },
          articleId: { type: "string" },
          email: { $ref: "#/components/schemas/Email" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Share: {
        type: "object",
        required: ["id", "articleId", "email", "createdAt"],
        properties: {
          id: { type: "string" },
          articleId: { type: "string" },
          email: { $ref: "#/components/schemas/Email" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
    },
  },
} as const;
