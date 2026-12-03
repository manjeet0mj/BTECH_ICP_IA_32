import { useState } from "react";
import { ChevronDown, ChevronRight, File, Folder, FolderOpen } from "lucide-react";

function TreeNode({ node, depth = 0 }) {
  const [open, setOpen] = useState(depth < 2);
  const isDirectory = node.type === "directory" || Array.isArray(node.children);
  const Icon = isDirectory ? open ? FolderOpen : Folder : File;

  return (
    <li className="tree-node">
      <button
        type="button"
        className="tree-row"
        style={{ paddingLeft: `${12 + depth * 17}px` }}
        onClick={() => isDirectory && setOpen((value) => !value)}
        aria-expanded={isDirectory ? open : undefined}
        disabled={!isDirectory}
      >
        {isDirectory ? open ? <ChevronDown size={13} /> : <ChevronRight size={13} /> : <span className="tree-spacer" />}
        <Icon size={14} className={isDirectory ? "tree-folder-icon" : "tree-file-icon"} />
        <span>{node.name}</span>
      </button>
      {isDirectory && open && node.children?.length > 0 && (
        <ul className="tree-children">
          {node.children.map((child) => <TreeNode key={`${node.name}/${child.name}`} node={child} depth={depth + 1} />)}
        </ul>
      )}
    </li>
  );
}

export default function FileTree({ tree = [], source = "unavailable", loading = false, error = null }) {
  if (loading) return <div className="tree-state" role="status">Loading resolved project structure…</div>;
  if (error) return <div className="tree-state tree-error" role="alert">{error}</div>;
  if (!tree.length) {
    return (
      <div className="tree-state">
        File tree becomes available after module resolution is connected.
      </div>
    );
  }

  return (
    <div className="file-tree-wrap">
      {source === "development-fixture" && <div className="fixture-banner">Illustrative development fixture — not a resolved project</div>}
      <ul className="file-tree-list">
        {tree.map((node) => <TreeNode key={node.name} node={node} />)}
      </ul>
    </div>
  );
}
