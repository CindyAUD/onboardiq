# Real-Time Auction Analytics Architecture Analysis

Here's the comprehensive JSON architecture analysis:

```json
{
  "project": {
    "name": "Real-Time Auction Analytics Pipeline",
    "description": "End-to-end owned real-time analytics platform for e-commerce auctions built with modern, lightweight technologies",
    "status": "Phase 5 Complete",
    "repository": "https://github.com/CindyAUD/real-time-auction-analytics.git",
    "base_directory": "//wsl.localhost/Ubuntu/root/projects/real-time-auction-analytics"
  },
  "architecture": {
    "pattern": "Event-Driven Stream Processing Pipeline",
    "data_flow": [
      "Event Simulator/Producer",
      "Redpanda (Kafka-compatible broker)",
      "Stream Processor (aiokafka)",
      "Partitioned Parquet Files (Hive-style)",
      "FastAPI + DuckDB (Query Layer)",
      "Streamlit Dashboard"
    ],
    "monitoring": "Prometheus + Grafana"
  },
  "components": {
    "message_broker": {
      "technology": "Redpanda",
      "version": "latest",
      "container": "redpanda",
      "ports": {
        "internal": 9092,
        "external": 19092,
        "admin": 9644
      },
      "configuration": {
        "memory": "1G",
        "smp": 1,
        "overprovisioned": true
      },
      "topics": [
        {
          "name": "raw_events",
          "purpose": "Ingestion of validated auction events",
          "partitions": 1,
          "replicas": 1
        },
        {
          "name": "processed_events",
          "purpose": "Enriched events after processing",
          "partitions": 1,
          "replicas": 1
        },
        {
          "name": "dead_letter",
          "purpose": "Failed events with error metadata",
          "partitions": 1,
          "replicas": 1
        }
      ],
      "rationale": "Kafka-compatible, single binary, high performance, no ZooKeeper, lower resource usage than Kafka"
    },
    "event_producer": {
      "technology": "Python + confluent-kafka-python",
      "location": "producer/main.py",
      "features": [
        "Pydantic v2 validation before publish",
        "User-based partitioning (user_id as key)",
        "Delivery callbacks and proper flushing",
        "Prometheus metrics exposure"
      ],
      "metrics": {
        "port": 8002,
        "exposed": [
          "events_produced_total (by event_type)",
          "events_failed_total (by reason)",
          "produce_latency_seconds (histogram)"
        ]
      },
      "configuration": {
        "bootstrap_servers": "localhost:19092",
        "acks": "all",
        "linger_ms": 5
      }
    },
    "stream_processor": {
      "technology": "Python + aiokafka",
      "container": "auction-processor",
      "location": "faust_app/",
      "port": 8001,
      "components": {
        "consumer": {
          "file": "faust_app/app/consumer.py",
          "group_id": "auction-processor",
          "auto_offset_reset": "earliest",
          "batch_size": 10,
          "features": [
            "Manual commit for control",
            "Dead-letter queue handling",
            "Batch processing with Parquet sink"
          ]
        },
        "enrichment": {
          "file": "faust_app/app/enrichment.py",
          "operations": [
            "Parse and validate events",
            "Add processed_at timestamp",
            "Calculate bid_increment and bid_increment_pct",
            "ISO timestamp conversion"
          ]
        },
        "aggregator": {
          "file": "faust_app/app/aggregator.py",
          "type": "Tumbling 1-minute windows",
          "metrics": [
            "bids_per_item (by window + item_id)",
            "views_per_item (by window + item_id)",
            "revenue_per_category (by window + category)"
          ],
          "note": "In-memory aggregation (not persistent across restarts)"
        },
        "sink": {
          "file": "faust_app/app/sink.py",
          "output_format": "Parquet",
          "partitioning": "Hive-style (year/month/day/hour)",
          "output_path": "/data/processed"
        },
        "metrics": {
          "file": "faust_app/app/metrics.py",
          "port": 8001,
          "exposed": [
            "pipeline_events_consumed_total (by event_type)",
            "pipeline_events_failed_total",
            "pipeline_processing_seconds (histogram)"
          ]
        }
      },
      "rationale": "Better Python 3.12 compatibility than Faust, full control, easier debugging, no framework magic"
    },
    "storage": {
      "technology": "Parquet (columnar format)",
      "partitioning": "Hive-style: year/month/day/hour",
      "location": "/data/processed",
      "volume": "parquet-data",
      "features": [
        "Columnar format for efficient analytics",
        "Excellent compression",
        "Native DuckDB support",
        "Time-based partitioning for efficient queries"
      ],
      "rationale": "Excellent compression, native support in DuckDB, future-proof for scale"
    },
    "analytics_engine": {
      "technology": "DuckDB",
      "type": "Embedded OLAP database",
      "mode": "In-memory with Parquet scanning",
      "features": [
        "Zero ETL (direct Parquet reading)",
        "Extremely fast analytical queries",
        "SQL interface",
        "In-process execution"
      ],
      "rationale": "Extremely fast OLAP queries on Parquet with zero ETL, in-process, embedded, simple"
    },
    "api_layer": {
      "technology": "FastAPI",
      "container": "auction-api",
      "location": "api/main.py",
      "port": 8000,
      "features": [
        "Automatic Swagger UI documentation",
        "Pydantic response models",
        "In-memory TTL cache (30s)",
        "DuckDB query execution"
      ],
      "endpoints": [
        {
          "path": "/health",
          "method": "GET",
          "description": "Health check and Parquet path validation"
        },
        {
          "path": "/api/top-items",
          "method": "GET",
          "description": "Top items by bid activity",
          "parameters": ["limit (1-50, default 10)"]
        },
        {
          "path": "/api/revenue",
          "method": "GET",
          "description": "Revenue over time",
          "parameters": ["hours (1-168, default 24)"]
        },
        {
          "path": "/api/funnel",
          "method": "GET",
          "description": "Conversion funnel (views → bids → purchases)"
        },
        {
          "path": "/api/stats",
          "method": "GET",
          "description": "Overall statistics"
        },
        {
          "path": "/api/recent-events",
          "method": "GET",
          "description": "Most recent enriched events",
          "parameters": ["limit (1-100, default 10)"]
        }
      ],
      "caching": {
        "type": "In-memory TTL",
        "ttl_seconds": 30,
        "cached_endpoints": ["/api/top-items"]
      },
      "rationale": "Modern, fast, automatic Swagger UI, excellent Pydantic integration"
    },
    "dashboard": {
      "technology": "Streamlit",
      "container": "auction-dashboard",
      "location": "dashboard/main.py",
      "port": 8501,
      "features": [
        "Auto-refresh (configurable 5-30s)",
        "Plotly interactive charts",
        "Multiple visualization sections",
        "Real-time data updates"
      ],
      "sections": [
        "Key metrics (views, bids, purchases, conversion)",
        "Conversion funnel visualization",
        "Top 10 items by bids",
        "Revenue trend (24 hours)",
        "Recent events table"
      ],
      "api_connection": "http://api:8000",
      "rationale": "Rapid development of data apps with auto-refresh"
    },
    "monitoring": {
      "prometheus": {
        "container": "prometheus",
        "port": 9090,
        "config": "prometheus.yml",
        "scrape_interval": "15s",
        "targets": [
          {
            "job": "prometheus",
            "target": "localhost:9090"
          },
          {
            "job": "redpanda",
            "target": "redpanda:9644"
          },
          {
            "job": "processor",
            "target": "processor:8001"
          },
          {
            "job": "producer",
            "target": "host.docker.internal:8002"
          }
        ]
      },
      "grafana": {
        "container": "grafana",
        "port": 3000,
        "credentials": {
          "username": "admin",
          "password": "admin"
        },
        "provisioning": {
          "datasources": "grafana/provisioning/datasources/prometheus.yml",
          "dashboards": "grafana/provisioning/dashboards/auction-pipeline.json"
        },
        "features": [
          "Pre-configured Prometheus datasource",
          "Custom auction pipeline dashboard",
          "Automatic dashboard provisioning"
        ]
      }
    },
    "load_testing": {
      "technology": "Locust",
      "container": "auction-loadtest",
      "location": "loadtest/locustfile.py",
      "port": 8089,
      "features": [
        "Kafka event generation with producer pool",
        "API endpoint testing",
        "Realistic event distribution (70% views, 25% bids, 5% purchases)",
        "Thread-safe producer pooling",
        "Configurable load patterns"
      ],
      "user_classes": [
        {
          "name": "AuctionUser",
          "description": "Full pipeline testing (Kafka + API)",
          "tasks": [
            "produce_event (weight 10)",
            "test_api_stats (weight 3)",
            "test_api_funnel (weight 3)",
            "test_api_top_items (weight 2)",
            "test_api_revenue (weight 1)",
            "test_api_health (weight 1)"
          ]
        },
        {
          "name": "APILoadUser",
          "description": "API-only load testing",
          "tasks": [
            "stats (weight 5)",
            "funnel (weight 5)",
            "top_items (weight 3)",
            "revenue (weight 2)",
            "health (weight 1)"
          ]
        }
      ],
      "kafka_config": {
        "producer_pool_size": 10,
        "compression": "lz4",
        "acks": "1",
        "batch_size": 10000
      }
    }
  },
  "data_models": {
    "location": "schemas/events.py",
    "validation": "Pydantic v2",
    "base_event": {
      "fields": [
        "event_id (UUID, auto-generated)",
        "timestamp (datetime, auto-generated)",
        "user_id (string, required)",
        "item_id (string, required)",
        "session_id (string, optional)"
      ]
    },
    "event_types": [
      {
        "name": "ItemViewEvent",
        "type": "item_view",
        "additional_fields": [
          "category (string)",
          "price (float, optional)"
        ]
      },
      {
        "name": "BidPlacedEvent",
        "type": "bid_placed",
        "additional_fields": [
          "bid_amount (float)",
          "previous_bid (float, optional)"
        ]
      },
      {
        "name": "PurchaseCompletedEvent",
        "type": "purchase_completed",
        "additional_fields": [
          "final_price (float)",
          "payment_method (string)"
        ]
      }
    ]
  },
  "deployment": {
    "orchestration": "Docker Compose",
    "file": "docker-compose.yml",
    "network": "pipeline_net (bridge)",
    "volumes": [
      {
        "name": "redpanda-data",
        "purpose": "Redpanda data persistence"
      },
      {
        "name": "grafana-data",
        "purpose": "Grafana configuration persistence"
      },
      {
        "name": "parquet-data",
        "purpose": "Shared Parquet storage between processor and API"
      }
    ],
    "services": [
      "redpanda",
      "processor",
      "api",
      "dashboard",
      "prometheus",
      "grafana",
      "loadtest"
    ]
  },
  "key_features": [
    "Real-time event ingestion with Pydantic validation and dead-letter queue",
    "Stream processing with enrichment and 1-minute tumbling windows",
    "Efficient storage using partitioned Parquet files",
    "Powerful analytics via DuckDB (zero ETL)",
    "Clean REST API with interactive Swagger documentation",
    "Live dashboard with auto-refresh and Plotly charts",
    "Observability through Prometheus metrics and Grafana",
    "Load testing capability with Locust"
  ],
  "technology_decisions": {
    "documented_in": "docs/ADR-001-core-architecture.md",
    "rationale": {
      "redpanda_over_kafka": "Lighter, faster, easier to run, no ZooKeeper",
      "aiokafka_over_faust": "Better Python 3.12 compatibility, more control",
      "parquet_duckdb": "Excellent performance with zero ETL",
      "fastapi": "Modern, fast, great documentation",
      "streamlit": "Rapid, beautiful data dashboards"
    },
    "trade_offs": [
      "In-memory window aggregation (not persistent across restarts)",
      "Manual consumer management instead of high-level framework",
      "Parquet-based serving slightly higher latency than dedicated OLAP database"
    ]
  },
  "future_enhancements": [
    "Add authentication to the API",
    "Migrate window aggregation to Redis or ClickHouse",
    "Deploy to Kubernetes/cloud",
    "Add alerting in Grafana",
    "Real web frontend producers (instead of simulator)"
  ],
  "development": {
    "quick_start": {
      "1": "docker compose up -d",
      "2": "python -m producer.main 10",
      "3": "Access services at respective ports"
    },
    "code_quality": {
      "pre_commit": ".pre-commit-config.yaml",
      "tools": ["ruff", "mypy", "pytest"],
      "ci": ".github/ (GitHub Actions)"
    }
  }
}
```

This JSON provides a complete architectural overview including all components, data flows, technologies, configurations, and design decisions for the real-time auction analytics pipeline.