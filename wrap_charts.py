#!/usr/bin/env python3
"""
Script to wrap all chart components with AnimatedChart in dashboard page.
"""

import re

# Read the file
with open('/home/user/virunga-dashboard/frontend/src/app/dashboard/page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Pattern to find chart components that are NOT already wrapped
# Look for: <div className="...h-[...px]...">\n  <(Line|Bar|Doughnut)
# But NOT preceded by <AnimatedChart

delay_counter = 0

def wrap_chart(match):
    global delay_counter
    delay_counter += 100
    indent = match.group(1)
    div_tag = match.group(2)
    chart_type = match.group(3)

    # Check if already wrapped by looking backwards
    return f'{indent}<AnimatedChart delay={{{delay_counter}}}>\n{indent}  {div_tag}\n{indent}    <{chart_type}'

# Find all unwrapped charts
# Pattern: (spaces)<div className="...h-[...px]...">(newline)(spaces)<(Line|Bar|Doughnut)
# NOT preceded by AnimatedChart

lines = content.split('\n')
result_lines = []
i = 0

while i < len(lines):
    line = lines[i]

    # Check if this is a div with height containing a chart
    if re.search(r'<div className="[^"]*h-\[(200|250|300)px\][^"]*">', line):
        # Check if next line has a chart component
        if i + 1 < len(lines) and re.search(r'<(Line|Bar|Doughnut)', lines[i + 1]):
            # Check if NOT already wrapped (previous line should not have AnimatedChart)
            if i == 0 or 'AnimatedChart' not in lines[i - 1]:
                # Get indentation
                indent_match = re.match(r'(\s*)', line)
                indent = indent_match.group(1) if indent_match else ''

                # Add AnimatedChart wrapper before the div
                delay_counter += 100
                result_lines.append(f'{indent}<AnimatedChart delay={{{delay_counter}}}>')
                result_lines.append(line)

                # Continue and find the closing </div> to add </AnimatedChart>
                div_count = 1
                i += 1
                while i < len(lines) and div_count > 0:
                    result_lines.append(lines[i])
                    if '<div' in lines[i]:
                        div_count += 1
                    if '</div>' in lines[i]:
                        div_count -= 1
                        if div_count == 0:
                            # Add closing AnimatedChart after this div
                            result_lines.append(f'{indent}</AnimatedChart>')
                    i += 1
                continue

    result_lines.append(line)
    i += 1

# Write back
with open('/home/user/virunga-dashboard/frontend/src/app/dashboard/page.tsx', 'w', encoding='utf-8') as f:
    f.write('\n'.join(result_lines))

print(f"Wrapped {delay_counter // 100} charts with AnimatedChart component")
