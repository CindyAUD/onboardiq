# Glossary Extraction Analysis - Real-Time Auction Analytics

## JSON Report

```json
{
  "repository": "real-time-auction-analytics",
  "analysis_date": "2026-05-15T22:19:57Z",
  "glossary_extraction_status": "implicit",
  "summary": {
    "has_explicit_glossary": false,
    "has_domain_models": true,
    "has_event_schemas": true,
    "extraction_method": "code_analysis"
  },
  "domain_terminology": {
    "core_concepts": [
      {
        "term": "AuctionEvent",
        "definition": "Union type representing all possible auction events in the system",
        "location": "schemas/events.py:29",
        "type": "type_alias",
        "variants": ["ItemViewEvent", "BidPlacedEvent", "PurchaseCompletedEvent"]
      },
      {
        "term": "BaseEvent",
        "definition": "Base model for all auction events with common fields",
        "location": "schemas/events.py:6-11",
        "type": "pydantic_model",
        "fields": ["event_id", "timestamp", "user_id", "item_id", "session_id"]
      }
    ],
    "event_types": [
      {
        "term": "ItemViewEvent",
        "definition": "Event triggered when a user views an auction item",
        "location": "schemas/events.py:13-16",
        "type": "pydantic_model",
        "specific_fields": ["event_type", "category", "price"]
      },
      {
        "term": "BidPlacedEvent",
        "definition": "Event triggered when a user places a bid on an item",
        "location": "schemas/events.py:18-21",
        "type": "pydantic_model",
        "specific_fields": ["event_type", "bid_amount", "previous_bid"]
      },
      {
        "term": "PurchaseCompletedEvent",
        "definition": "Event triggered when a purchase is finalized",
        "location": "schemas/events.py:23-26",
        "type": "pydantic_model",
        "specific_fields": ["event_type", "final_price", "payment_method"]
      }
    ],
    "processing_concepts": [
      {
        "term": "enrichment",
        "definition": "Process of adding computed fields to events (bid_increment, bid_rank, processed_at)",
        "location": "faust_app/app/enrichment.py:22-32",
        "type": "function",
        "operations": ["timestamp_conversion", "bid_increment_calculation", "bid_increment_percentage"]
      },
      {
        "term": "windowed_aggregation",
        "definition": "1-minute tumbling window aggregation for real-time metrics",
        "location": "faust_app/app/aggregator.py",
        "type": "class",
        "metrics": ["views_per_item", "bids_per_item", "revenue_per_category"]
      },
      {
        "term": "partitioned_storage",
        "definition": "Hive-style partitioning by event_date and event_hour for efficient querying",
        "location": "faust_app/app/sink.py",
        "type": "storage_pattern",
        "partition_keys": ["event_date", "event_hour"]
      }
    ],
    "analytics_metrics": [
      {
        "term": "conversion_rate",
        "definition": "Percentage of views that result in bids (bid_count / view_count * 100)",
        "location": "api/main.py:99-102",
        "type": "computed_metric",
        "formula": "COUNT_IF(event_type = 'bid_placed') * 100.0 / NULLIF(COUNT_IF(event_type = 'item_view'), 0)"
      },
      {
        "term": "view_to_bid_rate",
        "definition": "Funnel metric showing conversion from views to bids",
        "location": "api/main.py:159-161",
        "type": "funnel_metric"
      },
      {
        "term": "bid_to_purchase_rate",
        "definition": "Funnel metric showing conversion from bids to purchases",
        "location": "api/main.py:162-165",
        "type": "funnel_metric"
      }
    ]
  },
  "technology_glossary": {
    "message_broker": {
      "term": "Redpanda",
      "definition": "Kafka-compatible message broker used for event streaming",
      "rationale": "Lighter, faster, easier to run than Kafka",
      "location": "docs/ADR-001-core-architecture.md:22"
    },
    "stream_processor": {
      "term": "aiokafka",
      "definition": "Python async Kafka client for stream processing",
      "rationale": "Better Python 3.12 compatibility than Faust, full control",
      "location": "docs/ADR-001-core-architecture.md:23"
    },
    "storage": {
      "term": "Parquet",
      "definition": "Columnar storage format with partitioning",
      "rationale": "Excellent compression, native DuckDB support",
      "location": "docs/ADR-001-core-architecture.md:24"
    },
    "analytics_engine": {
      "term": "DuckDB",
      "definition": "In-process OLAP database for querying Parquet files",
      "rationale": "Extremely fast queries with zero ETL",
      "location": "docs/ADR-001-core-architecture.md:25"
    }
  },
  "api_endpoints": [
    {
      "endpoint": "/health",
      "description": "Health check endpoint",
      "response_model": "HealthResponse"
    },
    {
      "endpoint": "/api/top-items",
      "description": "Top items by bid activity with conversion rates",
      "response_model": "List[TopItem]"
    },
    {
      "endpoint": "/api/revenue",
      "description": "Revenue over time by hour",
      "response_model": "List[RevenueHour]"
    },
    {
      "endpoint": "/api/funnel",
      "description": "Conversion funnel metrics (views → bids → purchases)",
      "response_model": "FunnelResponse"
    },
    {
      "endpoint": "/api/stats",
      "description": "Overall statistics across all events",
      "response_model": "StatsResponse"
    },
    {
      "endpoint": "/api/recent-events",
      "description": "Most recent enriched events",
      "response_model": "List[dict]"
    }
  ],
  "extraction_recommendations": {
    "current_state": "Domain terminology is well-defined through Pydantic models and code structure, but lacks explicit glossary documentation",
    "suggested_improvements": [
      "Create a GLOSSARY.md file documenting all domain terms",
      "Add docstrings to Pydantic models explaining business context",
      "Document metric calculations in a centralized location",
      "Create API documentation with business term definitions",
      "Add inline comments explaining enrichment logic"
    ],
    "extraction_tools": [
      "Pydantic schema introspection for automatic term extraction",
      "AST parsing for function and class documentation",
      "OpenAPI schema generation from FastAPI for API glossary"
    ]
  },
  "code_quality": {
    "schema_validation": "Strong - Uses Pydantic v2 for all event models",
    "type_hints": "Excellent - Comprehensive type annotations throughout",
    "documentation": "Moderate - ADR present, but missing inline documentation",
    "api_documentation": "Good - FastAPI auto-generates Swagger UI"
  }
}
```

## Key Findings

**Glossary Extraction Capability**: The repository has **implicit glossary** through well-structured code but lacks explicit documentation.

**Strengths**:
- Clear domain modeling with Pydantic schemas
- Strong type system enables automatic term extraction
- Consistent naming conventions across codebase
- Architecture Decision Record documents technology choices

**Gaps**:
- No dedicated GLOSSARY.md or terminology documentation
- Limited docstrings on domain models
- Business logic embedded in code without explanation
- Metric calculations lack business context documentation

**Recommended Next Steps**:
1. Extract terms from Pydantic models to create GLOSSARY.md
2. Add comprehensive docstrings to all event models
3. Document business metrics and their formulas
4. Create API documentation with business terminology