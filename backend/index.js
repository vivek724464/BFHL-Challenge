const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
const isValidFormat = (str) => {
    return /^[A-Z]->[A-Z]$/.test(str) && str[0] !== str[3];
};

app.post('/bfhl', (req, res) => {
    try {
        const { data } = req.body;
        const user_id = "vivekkumar_01012005"; 
        const email_id = "vivek2323.be23@chitkara.edu.in";
        const college_roll_number = "2310992323";

        if (!data || !Array.isArray(data)) {
            return res.status(400).json({ error: "Invalid request body. 'data' must be an array." });
        }

        const invalid_entries = [];
        const seen_edges = new Set();
        const duplicate_edges_set = new Set();
        const accepted_edges = [];
        const parentMap = {}; 
        const adj = {};       
        const nodes = new Set();
        data.forEach(item => {
            if (typeof item !== 'string') return;
            const trimmed = item.trim();
            
            if (!isValidFormat(trimmed)) {
                invalid_entries.push(item); 
                return;
            }
            if (seen_edges.has(trimmed)) {
                duplicate_edges_set.add(trimmed);
                return;
            }
            seen_edges.add(trimmed);

            const u = trimmed[0];
            const v = trimmed[3];
            nodes.add(u);
            nodes.add(v);

            if (parentMap[v]) return; 

            parentMap[v] = u;
            if (!adj[u]) adj[u] = [];
            adj[u].push(v);
            accepted_edges.push([u, v]);
        });
        const undirected = {};
        for (let n of nodes) undirected[n] = [];
        for (let [u, v] of accepted_edges) {
            undirected[u].push(v);
            undirected[v].push(u);
        }

        const visited = new Set();
        const hierarchies = [];
        let total_trees = 0;
        let total_cycles = 0;
        let max_depth = 0;
        let largest_tree_root = null;

        const buildTree = (node) => {
            let obj = {};
            let maxChildDepth = 0;
            if (adj[node]) {
                for (let child of adj[node]) {
                    let childResult = buildTree(child);
                    obj[child] = childResult.obj;
                    if (childResult.depth > maxChildDepth) {
                        maxChildDepth = childResult.depth;
                    }
                }
            }
            return { obj, depth: maxChildDepth + 1 };
        };

        for (let n of nodes) {
            if (!visited.has(n)) {
                const comp = [];
                const q = [n];
                visited.add(n);
                
                while (q.length > 0) {
                    let curr = q.shift();
                    comp.push(curr);
                    for (let neighbor of undirected[curr]) {
                        if (!visited.has(neighbor)) {
                            visited.add(neighbor);
                            q.push(neighbor);
                        }
                    }
                }

                const roots = comp.filter(node => !parentMap[node]);

                if (roots.length === 1) {
                    let root = roots[0];
                    let treeData = buildTree(root);
                    hierarchies.push({ root, tree: { [root]: treeData.obj }, depth: treeData.depth });
                    total_trees++;

                    if (treeData.depth > max_depth) {
                        max_depth = treeData.depth;
                        largest_tree_root = root;
                    } else if (treeData.depth === max_depth) {
                        if (largest_tree_root === null || root < largest_tree_root) {
                            largest_tree_root = root;
                        }
                    }
                } else if (roots.length === 0) {
                    comp.sort();
                    let root = comp[0]; 
                    hierarchies.push({ root, tree: {}, has_cycle: true });
                    total_cycles++;
                }
            }
        }

        res.json({
            user_id,
            email_id,
            college_roll_number,
            hierarchies,
            invalid_entries,
            duplicate_edges: Array.from(duplicate_edges_set),
            summary: { total_trees, total_cycles, largest_tree_root: largest_tree_root || "" }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

module.exports = app;