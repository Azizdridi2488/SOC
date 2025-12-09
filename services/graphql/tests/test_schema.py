import pytest
from app.main import schema

@pytest.mark.asyncio
async def test_schema_validity():
    # Strawberry schema validation
    from strawberry.schema.config import StrawberryConfig
    assert schema.get_type_by_name("Query") is not None

@pytest.mark.asyncio
async def test_search_menu_query():
    query = """
        query {
            searchMenu(term: "P") {
                name
            }
        }
    """
    result = await schema.execute(query)
    assert result.errors is None
    assert result.data is not None
    assert "searchMenu" in result.data
