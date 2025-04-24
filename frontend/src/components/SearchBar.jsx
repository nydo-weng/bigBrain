import { Form, InputGroup, Button } from "react-bootstrap";
import { FaSearch } from "react-icons/fa";

function SearchBar({
  value,
  onChange,
  onClear,
  placeholder = "Search by name...",
}) {
  return (
    <InputGroup
      className="mb-4 shadow-sm rounded"
      style={{ maxWidth: "400px" }}
    >
      <InputGroup.Text style={{ backgroundColor: "#f8f9fa" }}>
        <FaSearch style={{ color: "#6c757d" }} />
      </InputGroup.Text>

      <Form.Control
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border-start-0"
        style={{ fontSize: "1rem" }}
      />

      {value && (
        <Button variant="outline-danger" onClick={onClear}>
          Clear
        </Button>
      )}
    </InputGroup>
  );
}

export default SearchBar;
