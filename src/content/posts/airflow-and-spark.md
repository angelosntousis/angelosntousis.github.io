---
title: "Airflow and Spark, Explained Together"
date: "2026-07-18"
summary: "One tool decides what runs and when. The other does the heavy lifting. A short, animated tour of both."
---

Imagine that every morning you need to collect yesterday's orders, build features from them, train a model, and publish it.

That raises two different questions. *What should run, in what order, and what happens when something fails?* And *how do you process data that is too big for one machine?* Apache Airflow answers the first. Apache Spark answers the second.

::figure roles::

## Airflow: the conductor

Airflow does not crunch your data. It coordinates the systems that do. You describe a workflow as a **DAG**, a directed acyclic graph: tasks are the nodes, dependencies are the arrows, and no arrow ever leads back in a circle.

The graph is ordinary Python:

```python
import pendulum
from airflow.providers.apache.spark.operators.spark_submit import SparkSubmitOperator
from airflow.sdk import dag, task


@dag(schedule="@daily", start_date=pendulum.datetime(2026, 1, 1), catchup=False,
     default_args={"retries": 2})
def daily_sales():
    features = SparkSubmitOperator(
        task_id="features",
        application="features.py",
        application_args=["--day", "{{ ds }}"],  # the run's date
    )

    @task
    def train(): ...

    @task
    def publish(): ...

    features >> train() >> publish()


daily_sales()
```

A scheduler watches the graph. As soon as everything a task depends on has succeeded, it hands the task to a worker. Independent tasks run side by side.

::figure dag::

Three habits make pipelines reliable:

- **Make tasks safe to repeat.** Running a task twice should leave the same result as running it once, $f(f(x))=f(x)$. Overwrite the day's partition instead of appending to it.
- **Retry bad luck, not bugs.** A network hiccup deserves a retry. Broken SQL should fail loudly.
- **Pass references, not data.** Tasks can exchange small values such as a file path. The dataset itself stays in storage.

## Spark: the muscle

A Spark application has one **driver**, which plans the work, and many **executors**, which do it. The data is cut into **partitions**, and one task works on one partition.

Spark is also lazy:

```python
totals = (
    spark.read.parquet("/data/orders")
    .filter(F.col("status") == "completed")
    .groupBy("customer_id")
    .agg(F.sum("amount").alias("total"))
)  # nothing has run yet

totals.write.mode("overwrite").parquet("/data/totals")  # now it runs
```

The first statement only builds a plan. The **write** is an action, so it starts the job. Because Spark sees the whole plan before running it, it can skip columns you never use and filter rows as early as possible.

Some steps are cheap: filtering happens inside each partition, with no communication. Others, such as grouping or joining, need all rows with the same key in the same place. Moving them there is a **shuffle**, and it is usually the expensive part.

::figure shuffle::

(For sums and counts, Spark first adds up what it can inside each partition, so less has to travel.)

## When one task holds everyone back

A stage ends only when its slowest task ends:

$$
T_{\text{stage}}\approx\max_i T_i.
$$

Suppose you join orders with customers and one customer owns most of the orders. All those rows land in one task, and the other executors sit waiting. This is **data skew**.

::figure skew::

Spark's adaptive query execution can split skewed partitions on its own. If the other table is small, send a copy of it to every executor (a *broadcast join*) and skip the shuffle. Otherwise you can *salt* the hot key, splitting it into several smaller ones by hand.

## Before you ship

- Can I safely rerun yesterday?
- Where does the data move? Check `df.explain()` and look for `Exchange`.
- Is one task much slower than the rest?
- Am I pulling too much to the driver with `collect()`?
- Is large data passing through Airflow? It shouldn't.

In short: let Airflow decide, let Spark compute, and keep each in its lane.
