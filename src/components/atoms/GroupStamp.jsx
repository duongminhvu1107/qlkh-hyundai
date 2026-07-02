export default function GroupStamp({ group }) {
  if (!group) {
    return (
      <span className="stamp" style={{ borderColor: "#9A9584", color: "#6B6656", background: "#EDEBE0" }}>
        Chưa phân nhóm
      </span>
    );
  }
  return (
    <span className="stamp" style={{ borderColor: group.color, color: group.color, background: group.bg }}>
      {group.label}
    </span>
  );
}
