import * as d3 from 'd3';

export class HierarchicalVisualization {
  constructor(container, dispatch, selectedCommunities = []) {
    this.container = container;
    this.dispatch = dispatch;
    this.selectedCommunities = selectedCommunities;
    this.margin = { top: 20, right: 20, bottom: 20, left: 20 };
    this.width = 1000 - this.margin.left - this.margin.right;
    this.height = 800 - this.margin.top - this.margin.bottom;
    this.data = [];
    this.layoutType = 'tree'; // 'tree', 'treemap', 'pack'
    this.valueAttribute = 'ViolentCrimesPerPop';
    
    this.init();
  }

  init() {
    // nettoyage conteneur
    d3.select(this.container).selectAll('*').remove();

    // création SVG
    this.svg = d3.select(this.container)
      .append('svg')
      .attr('class', 'hierarchical')
      .attr('width', this.width + this.margin.left + this.margin.right)
      .attr('height', this.height + this.margin.top + this.margin.bottom);

    // création groupe principal
    this.g = this.svg.append('g')
      .attr('transform', `translate(${this.margin.left},${this.margin.top})`);

    // création tooltip
    this.tooltip = d3.select('body').append('div')
      .attr('class', 'tooltip')
      .style('opacity', 0);

    // ajout contrôles de layout
    this.addControls();
  }

  addControls() {
    const controlsContainer = d3.select(this.container)
      .insert('span', ':first-child')
      .style('margin-bottom', '10px');

    const layouts = ['tree', 'treemap', 'pack'];
    const layoutButtons = controlsContainer.selectAll('button')
      .data(layouts)
      .enter()
      .append('button')
      .attr('class', 'button')
      .text(d => d.charAt(0).toUpperCase() + d.slice(1))
      .style('margin-right', '5px')
      .on('click', (event, layout) => {
        this.setLayout(layout);
      });
  }

  updateData(newData) {
    this.data = newData;
    this.hierarchyData = this.createHierarchy(newData);
    this.render();
  }

  createHierarchy(data) {
    // group by state, then by community
    const stateGroups = d3.group(data, d => d.state);
    
    const hierarchy = {
      name: 'United States',
      children: Array.from(stateGroups, ([state, communities]) => ({
        name: state,
        children: communities.map(community => ({
          name: community.communityname,
          value: community[this.valueAttribute] * 1000, // échelle pour la visibilité
          data: community
        }))
      }))
    };

    return d3.hierarchy(hierarchy);
  }

  render() {
    // rafraichissement visualisation
    this.g.selectAll('*').remove();

    switch (this.layoutType) {
      case 'tree':
        this.renderTree();
        break;
      case 'treemap':
        this.renderTreemap();
        break;
      case 'pack':
        this.renderPack();
        break;
    }
  }

  renderTree() {
    const treeLayout = d3.tree()
      .size([this.width - 100, this.height - 100]);

    const root = treeLayout(this.hierarchyData);

    // liens
    this.g.selectAll('.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.linkVertical()
        .x(d => d.x + 50)
        .y(d => d.y + 50));

    // noeuds
    const nodes = this.g.selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x + 50},${d.y + 50})`)
      .on('click', (event, d) => this.handleNodeClick(event, d))
      .on('mouseover', (event, d) => this.handleNodeMouseOver(event, d))
      .on('mouseout', (event, d) => this.handleNodeMouseOut(event, d));

    // circles (nodes)
    nodes.append('circle')
      .attr('r', d => d.children ? 6 : 4)
      .style('fill', d => this.getNodeColor(d))
      .style('stroke', d => this.getNodeStroke(d))
      .style('stroke-width', d => this.getNodeStrokeWidth(d));

    // labels
    nodes.append('text')
      .attr('dy', '.35em')
      .attr('x', d => d.children ? -10 : 10)
      .style('text-anchor', d => d.children ? 'end' : 'start')
      .text(d => d.data.name)
      .style('font-size', d => d.children ? '12px' : '10px');
  }

  renderTreemap() {
    const treemapLayout = d3.treemap()
      .size([this.width, this.height])
      .padding(1)
      .round(true);

    treemapLayout(this.hierarchyData.sum(d => d.value));

    // cellules
    const cells = this.g.selectAll('.node')
      .data(this.hierarchyData.leaves())
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x0},${d.y0})`)
      .on('click', (event, d) => this.handleNodeClick(event, d))
      .on('mouseover', (event, d) => this.handleNodeMouseOver(event, d))
      .on('mouseout', (event, d) => this.handleNodeMouseOut(event, d));

    // rectangles
    cells.append('rect')
      .attr('width', d => d.x1 - d.x0)
      .attr('height', d => d.y1 - d.y0)
      .style('fill', d => this.getNodeColor(d))
      .style('stroke', d => this.getNodeStroke(d))
      .style('stroke-width', d => this.getNodeStrokeWidth(d));

    // labels
    cells.append('text')
      .attr('x', 1)
      .attr('y', 10)
      .text(d => d.data.name)
      .style('font-size', '10px')
      .style('fill', '#000')
      .each(function(d) {
        const width = d.x1 - d.x0;
        const text = d3.select(this);
        let textLength = text.node().getComputedTextLength();
        let textContent = text.text();
        
        while (textLength > width && textContent.length > 0) {
          textContent = textContent.slice(0, -1);
          text.text(textContent + '...');
          textLength = text.node().getComputedTextLength();
        }
      });
  }

  renderPack() {
    const packLayout = d3.pack()
      .size([this.width, this.height])
      .padding(3);

    const root = packLayout(this.hierarchyData.sum(d => d.value));

    // noeuds
    const nodes = this.g.selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x},${d.y})`)
      .on('click', (event, d) => this.handleNodeClick(event, d))
      .on('mouseover', (event, d) => this.handleNodeMouseOver(event, d))
      .on('mouseout', (event, d) => this.handleNodeMouseOut(event, d));

    // cercles
    nodes.append('circle')
      .attr('r', d => d.r)
      .style('fill', d => this.getNodeColor(d))
      .style('stroke', d => this.getNodeStroke(d))
      .style('stroke-width', d => this.getNodeStrokeWidth(d));

    // labels (seulement pour les noeuds feuilles qui ont assez d'espace)
    nodes.filter(d => !d.children && d.r > 15)
      .append('text')
      .attr('dy', '.3em')
      .style('text-anchor', 'middle')
      .style('font-size', '10px')
      .text(d => d.data.name.substring(0, Math.floor(d.r / 3)));
  }

  getNodeColor(d) {
    if (!d.data.data) {
      // noeud état
      return '#6c757d';
    }
    
    // noeud communauté - toujours coloré par taux de crime, la sélection sera affichée par stroke
    const crimeRate = d.data.data.ViolentCrimesPerPop;
    if (crimeRate < 0.2) return '#28a745'; // low crime -> green
    if (crimeRate < 0.4) return '#ffc107'; // med crime -> yellow
    return '#dc3545'; // high crime -> red
  }

  getNodeStroke(d) {
    if (!d.data.data) {
      // noeud état
      return '#fff';
    }
    
    // noeud communauté
    if (this.selectedCommunities.includes(d.data.name)) {
      return '#ff6b6b';
    }
    return '#fff';
  }

  getNodeStrokeWidth(d) {
    if (!d.data.data) {
      // noeud état
      return 2;
    }
    
    // noeud communauté - plus gros quand sélectionné
    if (this.selectedCommunities.includes(d.data.name)) {
      return 3;
    }
    return 1.5;
  }

  handleNodeClick(event, d) {
    event.stopPropagation();
    
    if (!d.data.data) {
      // noeud état - sélection/désélection de toutes les communautés de cet état
      const stateCommunities = this.data
        .filter(item => item.state === d.data.name)
        .map(item => item.communityname);
      
      const allSelected = stateCommunities.every(name => 
        this.selectedCommunities.includes(name)
      );
      
      let newSelection;
      if (allSelected) {
        // suppression de toutes les communautés de cet état
        newSelection = this.selectedCommunities.filter(name => 
          !stateCommunities.includes(name)
        );
      } else {
        // ajout de toutes les communautés de cet état
        newSelection = [...new Set([...this.selectedCommunities, ...stateCommunities])];
      }
      
      this.dispatch({ type: 'visualization/setSelectedCommunities', payload: newSelection });
    } else {
      // noeud de communauté
      const isSelected = this.selectedCommunities.includes(d.data.name);
      let newSelection;
      
      if (isSelected) {
        newSelection = this.selectedCommunities.filter(name => name !== d.data.name);
      } else {
        newSelection = [...this.selectedCommunities, d.data.name];
      }
      
      this.dispatch({ type: 'visualization/setSelectedCommunities', payload: newSelection });
    }
  }

  handleNodeMouseOver(event, d) {
    if (d.data.data) {
      // noeud de communauté
      this.tooltip.html(`
        <strong>${d.data.name}</strong><br/>
        State: ${d.data.data.state}<br/>
        Violent Crimes/Pop: ${(d.data.data.ViolentCrimesPerPop * 100).toFixed(2)}%<br/>
        Median Income: $${(d.data.data.medIncome * 1000).toFixed(0)}<br/>
        Population: ${(d.data.data.population * 1000).toFixed(0)}
      `)
        .style('left', (event.pageX + 10) + 'px')
        .style('top', (event.pageY - 28) + 'px');
    }

    this.dispatch({ type: 'visualization/setHoveredCommunity', payload: d.data.data });
  }

  handleNodeMouseOut(event, d) { 
    this.dispatch({ type: 'visualization/setHoveredCommunity', payload: null });
  }

  updateSelection(selectedCommunities) {
    this.selectedCommunities = selectedCommunities;
    this.render();
  }

  setLayout(layoutType) {
    this.layoutType = layoutType;
    this.render();
  }

  setValueAttribute(attribute) {
    this.valueAttribute = attribute;
    this.hierarchyData = this.createHierarchy(this.data);
    this.render();
  }

  destroy() {
    d3.select(this.container).selectAll('*').remove();
    this.tooltip.remove();
  }
}
