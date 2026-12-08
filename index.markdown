---
layout: index
---

# PORTFOLIO
A collection of personal and professional projects

{::nomarkdown}
<div class="card-grid">
  {% assign sorted_projects = site.projects | sort: "order", "last" %}  
  {% for project in sorted_projects %}
    <a class="card" href="{{ project.url | relative_url }}">
      {% if project.icon %}
      <img src="{{ project.icon | relative_url }}" alt="">
      {% endif %}

      <h2>{{ project.title }}</h2>
      <p>{{ project.summary }}</p>

      {% if project.stack %}
        <ul class="tags">
          {% for tech in project.stack %}
            <li>{{ tech }}</li>
          {% endfor %}
        </ul>
      {% endif %}
    </a>
  {% endfor %}
</div>
{:/nomarkdown}