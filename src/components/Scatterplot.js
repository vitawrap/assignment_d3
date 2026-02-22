import * as d3 from 'd3';

export class Scatterplot {
  constructor(container, dispatch, selectedCommunities = []) {
    this.container = container;
    this.dispatch = dispatch;
    this.selectedCommunities = selectedCommunities;
    this.margin = { top: 20, right: 20, bottom: 60, left: 60 };
    this.width = 600 - this.margin.left - this.margin.right;
    this.height = 800 - this.margin.top - this.margin.bottom;
    this.data = [];
    this.xAttribute = 'medIncome';
    this.yAttribute = 'ViolentCrimesPerPop';
    
    this.init();
  }

  init() {
    // container
    d3.select(this.container).selectAll('*').remove();

    // SVG
    this.svg = d3.select(this.container)
      .append('svg')
      .attr('class', 'scatterplot')
      .attr('width', this.width + this.margin.left + this.margin.right)
      .attr('height', this.height + this.margin.top + this.margin.bottom);

    // main group
    this.g = this.svg.append('g')
      .attr('transform', `translate(${this.margin.left},${this.margin.top})`);

    // scales
    this.xScale = d3.scaleLinear().range([0, this.width]);
    this.yScale = d3.scaleLinear().range([this.height, 0]);

    // axes
    this.xAxis = d3.axisBottom(this.xScale);
    this.yAxis = d3.axisLeft(this.yScale);

    // axis groups
    this.g.append('g')
      .attr('class', 'x-axis axis')
      .attr('transform', `translate(0,${this.height})`);

    this.g.append('g')
      .attr('class', 'y-axis axis');

    // axis labels
    this.g.append('text')
      .attr('class', 'x-axis-label axis-label')
      .attr('transform', `translate(${this.width / 2}, ${this.height + 40})`)
      .style('text-anchor', 'middle')
      .text('Revenu moyen');

    this.g.append('text')
      .attr('class', 'y-axis-label axis-label')
      .attr('transform', 'rotate(-90)')
      .attr('y', 0 - this.margin.left)
      .attr('x', 0 - (this.height / 2))
      .attr('dy', '1em')
      .style('text-anchor', 'middle')
      .text('Crime violent par habitant');

    // brush
    this.brush = d3.brush()
      .extent([[0, 0], [this.width, this.height]])
      .on('brush end', (event) => this.handleBrush(event));

    // brush group
    this.g.append('g')
      .attr('class', 'brush');

    // tooltip
    this.tooltip = d3.select('body').append('div')
      .attr('class', 'tooltip')
      .style('opacity', 0);
  }

  updateData(newData) {
    this.data = newData.filter(d => 
      d[this.xAttribute] != null && 
      d[this.yAttribute] != null && 
      !isNaN(d[this.xAttribute]) && 
      !isNaN(d[this.yAttribute])
    );

    // scales
    this.xScale.domain(d3.extent(this.data, d => d[this.xAttribute])).nice();
    this.yScale.domain(d3.extent(this.data, d => d[this.yAttribute])).nice();

    // axes
    this.g.select('.x-axis')
      .transition()
      .duration(1000)
      .call(this.xAxis);

    this.g.select('.y-axis')
      .transition()
      .duration(1000)
      .call(this.yAxis);

    this.render();
  }

  render() {
    // données liées aux cercles
    const circles = this.g.selectAll('.circle')
      .data(this.data, d => d.communityname);

    // vire les anciens cercles
    circles.exit()
      .transition()
      .duration(500)
      .style('opacity', 0)
      .remove();

    // nouveaux cercles
    const circlesEnter = circles.enter()
      .append('circle')
      .attr('class', 'circle')
      .attr('cx', d => this.xScale(d[this.xAttribute]))
      .attr('cy', d => this.yScale(d[this.yAttribute]))
      .attr('r', 2)
      .style('opacity', 0)
      .style('fill', '#007bff')
      .on('mouseover', (event, d) => this.handleMouseOver(event, d))
      .on('mouseout', (event, d) => this.handleMouseOut(event, d))
      .on('click', (event, d) => this.handleClick(event, d));

    // update cercles existants
    circles.merge(circlesEnter)
      .transition()
      .duration(1000)
      .attr('cx', d => this.xScale(d[this.xAttribute]))
      .attr('cy', d => this.yScale(d[this.yAttribute]))
      .style('opacity', 1)
      .style('fill', d => this.getCircleColor(d))
      .attr('class', d => this.getCircleClass(d));

    // brush
    this.g.select('.brush')
      .call(this.brush);
  }

  getCircleColor(d) {
    if (this.selectedCommunities.includes(d.communityname)) {
      return '#ff6b6b';
    }
    return '#007bff';
  }

  getCircleClass(d) {
    let className = 'circle';
    if (this.selectedCommunities.includes(d.communityname)) {
      className += ' selected';
    }
    return className;
  }

  handleBrush(event) {
    const selection = event.selection;
    
    if (!selection) {
      // brush clear
      this.dispatch({ type: 'visualization/setBrushedData', payload: [] });
      return;
    }

    const [[x0, y0], [x1, y1]] = selection;
    
    const brushedData = this.data.filter(d => {
      const x = this.xScale(d[this.xAttribute]);
      const y = this.yScale(d[this.yAttribute]);
      return x >= x0 && x <= x1 && y >= y0 && y <= y1;
    });

    this.dispatch({ type: 'visualization/setBrushedData', payload: brushedData });
  }

  handleMouseOver(event, d) {
    this.tooltip.transition()
      .duration(200)
      .style('opacity', .9);
    
    this.tooltip.html(`
      <strong>${d.communityname}</strong><br/>
      State: ${d.state}<br/>
      Median Income: $${(d.medIncome * 1000).toFixed(0)}<br/>
      Violent Crimes/Pop: ${(d.ViolentCrimesPerPop * 100).toFixed(2)}%<br/>
      Population: ${(d.population * 1000).toFixed(0)}
    `)
      .style('left', (event.pageX + 10) + 'px')
      .style('top', (event.pageY - 28) + 'px');

    this.dispatch({ type: 'visualization/setHoveredCommunity', payload: d });
  }

  handleMouseOut(event, d) {
    this.tooltip.transition()
      .duration(500)
      .style('opacity', 0);
    
    this.dispatch({ type: 'visualization/setHoveredCommunity', payload: null });
  }

  handleClick(event, d) {
    event.stopPropagation();
    
    const isSelected = this.selectedCommunities.includes(d.communityname);
    let newSelection;
    
    if (isSelected) {
      newSelection = this.selectedCommunities.filter(name => name !== d.communityname);
    } else {
      newSelection = [...this.selectedCommunities, d.communityname];
    }
    
    this.dispatch({ type: 'visualization/setSelectedCommunities', payload: newSelection });
  }

  updateSelection(selectedCommunities) {
    this.selectedCommunities = selectedCommunities;
    this.render();
  }

  clearBrush() {
    this.g.select('.brush').call(this.brush.clear);
  }

  setAttributes(xAttr, yAttr) {
    this.xAttribute = xAttr;
    this.yAttribute = yAttr;
    
    // uipdate axis labels
    this.g.select('.x-axis-label')
      .text(this.getAttributeLabel(xAttr));
    
    this.g.select('.y-axis-label')
      .text(this.getAttributeLabel(yAttr));
    
    this.updateData(this.data);
  }

  getAttributeLabel(attr) {
    const labels = {
      'medIncome': 'Median Income',
      'ViolentCrimesPerPop': 'Violent Crimes Per Population',
      'population': 'Population',
      'racepctblack': 'Black Population %',
      'racePctWhite': 'White Population %',
      'PctUnemployed': 'Unemployment %',
      'medFamInc': 'Median Family Income',
      'perCapInc': 'Per Capita Income',
      'PctPopUnderPov': 'Population Under Poverty %'
    };
    return labels[attr] || attr;
  }

  destroy() {
    d3.select(this.container).selectAll('*').remove();
    this.tooltip.remove();
  }
}
